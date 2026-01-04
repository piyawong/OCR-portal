import { IsString, IsOptional, IsDateString, IsNumber, IsArray, ValidateNested, IsBoolean, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

export class CreateOrganizationDto {
  @IsString()
  name: string;

  @IsString()
  @IsIn(['มูลนิธิ', 'สมาคม'])
  type: string;

  @IsBoolean()
  @IsOptional()
  isCancelled?: boolean;

  // Common fields
  @IsString()
  @IsOptional()
  address?: string;

  // Foundation-specific fields
  @IsString()
  @IsOptional()
  shortName?: string;

  @IsString()
  @IsOptional()
  logoUrl?: string;

  @IsString()
  @IsOptional()
  registrationNumber?: string;

  @IsString()
  @IsOptional()
  districtOffice?: string;

  @IsString()
  @IsOptional()
  logoDescription?: string;

  // Association-specific fields
  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  email?: string;

  // Nested data (optional - for type="มูลนิธิ")
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCharterSectionDto)
  @IsOptional()
  charterSections?: CreateCharterSectionDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCommitteeMemberDto)
  @IsOptional()
  committeeMembers?: CreateCommitteeMemberDto[];
}

export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) {}

export class CreateCharterSectionDto {
  @IsString()
  number: string;

  @IsString()
  title: string;

  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @IsNumber()
  @IsOptional()
  memberTermDuration?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCharterArticleDto)
  @IsOptional()
  articles?: CreateCharterArticleDto[];
}

export class UpdateCharterSectionDto extends PartialType(CreateCharterSectionDto) {}

export class CreateCharterArticleDto {
  @IsString()
  number: string;

  @IsString()
  content: string;

  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @IsString()
  @IsOptional()
  parentId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCharterArticleDto)
  @IsOptional()
  subItems?: CreateCharterArticleDto[];
}

export class UpdateCharterArticleDto extends PartialType(CreateCharterArticleDto) {}

export class CreateCommitteeMemberDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  position?: string;

  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @IsDateString()
  @IsOptional()
  appointmentDate?: string;
}

export class UpdateCommitteeMemberDto extends PartialType(CreateCommitteeMemberDto) {}

export class CreateFolderDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  parentId?: string;

  @IsString()
  organizationId: string;
}

export class UpdateFolderDto extends PartialType(CreateFolderDto) {}

export class UploadDocumentDto {
  @IsString()
  @IsOptional()
  parentId?: string;

  @IsString()
  organizationId: string;
}

// MetadataDocument DTOs (metadata_documents table with name and category)
export class CreateMetadataDocumentDto {
  @IsString()
  organizationId: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  category?: string;
}

export class UpdateMetadataDocumentDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  category?: string;
}
