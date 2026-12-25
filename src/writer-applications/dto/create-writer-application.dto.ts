import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateWriterApplicationDto {
  @ApiProperty({
    example:
      'I have been building distributed systems in Go and Rust and would like to share deep-dive benchmarks and architecture notes.',
    description: 'Reason for wanting to contribute (10 to 1000 characters)',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Motivation is required' })
  @MinLength(10, { message: 'Motivation must be at least 10 characters' })
  @MaxLength(1000, { message: 'Motivation must be at most 1000 characters' })
  motivation!: string;

  @ApiProperty({
    example: 'Linux Kernel, eBPF, Distributed Systems',
    description: 'Topics or domains you want to write about (2 to 300 characters)',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Topics are required' })
  @MinLength(2, { message: 'Topics must be at least 2 characters' })
  @MaxLength(300, { message: 'Topics must be at most 300 characters' })
  topics!: string;

  @ApiPropertyOptional({
    example: 'https://github.com/adalovelace',
    description: 'Optional URL to portfolio, GitHub, or sample technical writing',
  })
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Sample URL must be at most 500 characters' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'Sample URL must be a valid http:// or https:// URL' },
  )
  sampleUrl?: string;
}
