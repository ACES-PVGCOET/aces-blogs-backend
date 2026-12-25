import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
  UserRole,
} from '../common/index.js';
import { CreateWriterApplicationDto } from './dto/create-writer-application.dto.js';
import { ListWriterApplicationsQueryDto } from './dto/list-writer-applications-query.dto.js';
import { ReviewWriterApplicationDto } from './dto/review-writer-application.dto.js';
import { WriterApplicationsService } from './writer-applications.service.js';

@ApiTags('Writer Applications')
@ApiBearerAuth()
@ApiCookieAuth('aces_session')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class WriterApplicationsController {
  constructor(private readonly applications: WriterApplicationsService) {}

  @Post('writer-applications')
  @Roles(UserRole.READER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit writer application (Reader only)',
    description:
      'Allows a READER to apply for promotion to the WRITER role to contribute to ACES Blogs.',
  })
  @ApiResponse({ status: 201, description: 'Application submitted' })
  @ApiResponse({ status: 403, description: 'Only READER users can apply' })
  @ApiResponse({ status: 409, description: 'Pending application already exists' })
  submit(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWriterApplicationDto,
  ) {
    return this.applications.submit(user.id, dto);
  }

  @Get('writer-applications/mine')
  @ApiOperation({
    summary: 'Get my writer applications',
    description: 'Returns writer applications submitted by the authenticated user.',
  })
  @ApiResponse({ status: 200, description: 'Applications retrieved' })
  getMine(@CurrentUser() user: AuthenticatedUser) {
    return this.applications.getMine(user.id);
  }

  @Get('admin/writer-applications')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all writer applications (Admin only)',
    description:
      'Paginated list of writer applications with status filter, search, and counts.',
  })
  @ApiResponse({ status: 200, description: 'Applications list retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires ADMIN' })
  listAll(@Query() q: ListWriterApplicationsQueryDto) {
    return this.applications.listAll(q);
  }

  @Get('admin/writer-applications/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Inspect single writer application (Admin only)',
  })
  @ApiParam({ name: 'id', description: 'Writer application UUID' })
  @ApiResponse({ status: 200, description: 'Application retrieved' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.applications.getOne(id);
  }

  @Post('admin/writer-applications/:id/approve')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Approve writer application (Admin only)',
    description:
      'Marks the application as APPROVED, promotes the applicant from READER to WRITER, and logs the role change.',
  })
  @ApiParam({ name: 'id', description: 'Writer application UUID' })
  @ApiResponse({ status: 200, description: 'Application approved' })
  @ApiResponse({ status: 409, description: 'Already reviewed' })
  approve(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewWriterApplicationDto,
  ) {
    return this.applications.approve(admin.id, id, dto);
  }

  @Post('admin/writer-applications/:id/reject')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reject writer application (Admin only)',
    description: 'Marks the application as REJECTED with optional admin feedback.',
  })
  @ApiParam({ name: 'id', description: 'Writer application UUID' })
  @ApiResponse({ status: 200, description: 'Application rejected' })
  @ApiResponse({ status: 409, description: 'Already reviewed' })
  reject(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewWriterApplicationDto,
  ) {
    return this.applications.reject(admin.id, id, dto);
  }
}
