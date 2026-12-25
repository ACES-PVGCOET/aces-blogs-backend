import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  UserRole,
  UserStatus,
  WriterApplicationStatus,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateWriterApplicationDto } from './dto/create-writer-application.dto.js';
import { ListWriterApplicationsQueryDto } from './dto/list-writer-applications-query.dto.js';
import { ReviewWriterApplicationDto } from './dto/review-writer-application.dto.js';

const APPLICATION_SELECT = {
  id: true,
  userId: true,
  motivation: true,
  topics: true,
  sampleUrl: true,
  status: true,
  adminNote: true,
  reviewedById: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      profileImg: true,
      bio: true,
      linkedIn: true,
      role: true,
      status: true,
      createdAt: true,
    },
  },
  reviewedBy: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.WriterApplicationSelect;

@Injectable()
export class WriterApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async submit(userId: string, dto: CreateWriterApplicationDto) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true },
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new ForbiddenException('Active account required');
      }

      if (user.role !== UserRole.READER) {
        throw new ForbiddenException(
          'Only users with the READER role can apply to become a writer',
        );
      }

      const existingPending = await tx.writerApplication.findFirst({
        where: {
          userId,
          status: WriterApplicationStatus.PENDING,
        },
        select: { id: true },
      });

      if (existingPending) {
        throw new ConflictException(
          'You already have a pending writer application under review',
        );
      }

      return tx.writerApplication.create({
        data: {
          userId,
          motivation: dto.motivation.trim(),
          topics: dto.topics.trim(),
          sampleUrl: dto.sampleUrl ?? null,
          status: WriterApplicationStatus.PENDING,
        },
        select: APPLICATION_SELECT,
      });
    });
  }

  async getMine(userId: string) {
    return this.prisma.writerApplication.findMany({
      where: { userId },
      select: APPLICATION_SELECT,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
  }

  async listAll(q: ListWriterApplicationsQueryDto) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const search = q.search?.trim();

    const where: Prisma.WriterApplicationWhereInput = {
      ...(q.status && { status: q.status }),
      ...(search && {
        OR: [
          { topics: { contains: search, mode: 'insensitive' } },
          { user: { name: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [items, total, pending, approved, rejected] =
      await this.prisma.$transaction([
        this.prisma.writerApplication.findMany({
          where,
          select: APPLICATION_SELECT,
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.writerApplication.count({ where }),
        this.prisma.writerApplication.count({
          where: { status: WriterApplicationStatus.PENDING },
        }),
        this.prisma.writerApplication.count({
          where: { status: WriterApplicationStatus.APPROVED },
        }),
        this.prisma.writerApplication.count({
          where: { status: WriterApplicationStatus.REJECTED },
        }),
      ]);

    return {
      items,
      total,
      page,
      limit,
      counts: { pending, approved, rejected },
    };
  }

  async getOne(id: string) {
    const application = await this.prisma.writerApplication.findUnique({
      where: { id },
      select: APPLICATION_SELECT,
    });

    if (!application) {
      throw new NotFoundException('Writer application not found');
    }

    return application;
  }

  async approve(
    adminId: string,
    id: string,
    dto: ReviewWriterApplicationDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const application = await tx.writerApplication.findUnique({
        where: { id },
        select: {
          id: true,
          userId: true,
          status: true,
          user: { select: { role: true } },
        },
      });

      if (!application) {
        throw new NotFoundException('Writer application not found');
      }

      if (application.status !== WriterApplicationStatus.PENDING) {
        throw new ConflictException('Application has already been reviewed');
      }

      const { count } = await tx.writerApplication.updateMany({
        where: { id, status: WriterApplicationStatus.PENDING },
        data: {
          status: WriterApplicationStatus.APPROVED,
          adminNote: dto.adminNote ?? null,
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
      });

      if (count !== 1) {
        throw new ConflictException(
          'Application was modified by someone else. Reload and try again.',
        );
      }

      if (application.user.role === UserRole.READER) {
        await tx.user.update({
          where: { id: application.userId },
          data: { role: UserRole.WRITER },
        });

        await tx.roleChangeLog.create({
          data: {
            targetUserId: application.userId,
            changedBy: adminId,
            oldRole: UserRole.READER,
            newRole: UserRole.WRITER,
          },
        });
      }

      return tx.writerApplication.findUniqueOrThrow({
        where: { id },
        select: APPLICATION_SELECT,
      });
    });
  }

  async reject(
    adminId: string,
    id: string,
    dto: ReviewWriterApplicationDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const application = await tx.writerApplication.findUnique({
        where: { id },
        select: { id: true, status: true },
      });

      if (!application) {
        throw new NotFoundException('Writer application not found');
      }

      if (application.status !== WriterApplicationStatus.PENDING) {
        throw new ConflictException('Application has already been reviewed');
      }

      const { count } = await tx.writerApplication.updateMany({
        where: { id, status: WriterApplicationStatus.PENDING },
        data: {
          status: WriterApplicationStatus.REJECTED,
          adminNote: dto.adminNote ?? null,
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
      });

      if (count !== 1) {
        throw new ConflictException(
          'Application was modified by someone else. Reload and try again.',
        );
      }

      return tx.writerApplication.findUniqueOrThrow({
        where: { id },
        select: APPLICATION_SELECT,
      });
    });
  }
}
