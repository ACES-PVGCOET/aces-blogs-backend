import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewWriterApplicationDto {
  @ApiPropertyOptional({
    example: 'Welcome aboard! Looking forward to your kernel dispatches.',
    description: 'Optional review feedback or note from admin (max 500 chars)',
  })
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Admin note must be at most 500 characters' })
  adminNote?: string;
}
