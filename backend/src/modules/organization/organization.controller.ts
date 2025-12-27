import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { OrganizationService } from './organization.service';
import { QueryFailedError } from 'typeorm';
import {
  CreateOrganizationDto,
  UpdateOrganizationDto,
  CreateCharterSectionDto,
  UpdateCharterSectionDto,
  CreateCharterArticleDto,
  UpdateCharterArticleDto,
  CreateCommitteeMemberDto,
  UpdateCommitteeMemberDto,
  CreateFolderDto,
  UpdateFolderDto,
  UpdateMetadataDocumentDto,
} from './dto/create-organization.dto';

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  // ==================== Organization CRUD ====================

  @Post()
  async create(@Body() createDto: CreateOrganizationDto) {
    try {
      return await this.organizationService.create(createDto);
    } catch (error) {
      // Handle database constraint errors
      if (error instanceof QueryFailedError) {
        const dbError = error as any;
        if (dbError.code === '22001') {
          // Value too long for varchar
          throw new BadRequestException({
            message: 'Data too long for database field',
            error: 'FIELD_TOO_LONG',
            details: 'Organization name must not exceed 500 characters',
          });
        }
      }
      // Re-throw other errors
      throw new InternalServerErrorException({
        message: 'Failed to create organization',
        error: error.message,
      });
    }
  }

  @Post('upsert')
  async upsert(@Body() createDto: CreateOrganizationDto) {
    try {
      const result = await this.organizationService.upsert(createDto);
      return {
        ...result.organization,
        _isNew: result.isNew,
      };
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const dbError = error as any;
        if (dbError.code === '22001') {
          throw new BadRequestException({
            message: 'Data too long for database field',
            error: 'FIELD_TOO_LONG',
            details: 'Organization name must not exceed 500 characters',
          });
        }
      }
      throw new InternalServerErrorException({
        message: 'Failed to upsert organization',
        error: error.message,
      });
    }
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('isCancelled') isCancelled?: string,
  ) {
    return this.organizationService.findAll({
      search,
      type,
      isCancelled: isCancelled !== undefined ? isCancelled === 'true' : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateOrganizationDto) {
    return this.organizationService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationService.remove(id);
  }

  // ==================== Charter Section CRUD ====================

  @Get(':id/charter')
  getCharter(@Param('id') id: string) {
    return this.organizationService.getCharter(id);
  }

  @Post(':id/charter/sections')
  createSection(
    @Param('id') id: string,
    @Body() createDto: CreateCharterSectionDto,
  ) {
    return this.organizationService.createSection(id, createDto);
  }

  @Put('charter/sections/:sectionId')
  updateSection(
    @Param('sectionId') sectionId: string,
    @Body() updateDto: UpdateCharterSectionDto,
  ) {
    return this.organizationService.updateSection(sectionId, updateDto);
  }

  @Delete('charter/sections/:sectionId')
  removeSection(@Param('sectionId') sectionId: string) {
    return this.organizationService.removeSection(sectionId);
  }

  // ==================== Charter Article CRUD ====================

  @Post('charter/sections/:sectionId/articles')
  createArticle(
    @Param('sectionId') sectionId: string,
    @Body() createDto: CreateCharterArticleDto,
  ) {
    return this.organizationService.createArticle(sectionId, createDto);
  }

  @Put('charter/articles/:articleId')
  updateArticle(
    @Param('articleId') articleId: string,
    @Body() updateDto: UpdateCharterArticleDto,
  ) {
    return this.organizationService.updateArticle(articleId, updateDto);
  }

  @Delete('charter/articles/:articleId')
  removeArticle(@Param('articleId') articleId: string) {
    return this.organizationService.removeArticle(articleId);
  }

  // ==================== Committee Member CRUD ====================

  @Get(':id/committee')
  getCommitteeMembers(@Param('id') id: string) {
    return this.organizationService.getCommitteeMembers(id);
  }

  @Post(':id/committee')
  createMember(
    @Param('id') id: string,
    @Body() createDto: CreateCommitteeMemberDto,
  ) {
    return this.organizationService.createMember(id, createDto);
  }

  @Put('committee/:memberId')
  updateMember(
    @Param('memberId') memberId: string,
    @Body() updateDto: UpdateCommitteeMemberDto,
  ) {
    return this.organizationService.updateMember(memberId, updateDto);
  }

  @Delete('committee/:memberId')
  removeMember(@Param('memberId') memberId: string) {
    return this.organizationService.removeMember(memberId);
  }

  // ==================== Logo Upload ====================

  @Post(':id/logo')
  @UseInterceptors(FileInterceptor('file'))
  uploadLogo(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.organizationService.uploadLogo(id, file);
  }

  @Post('upsert-logo')
  @UseInterceptors(FileInterceptor('file'))
  upsertLogo(
    @Body('registrationNumber') registrationNumber: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.organizationService.upsertLogo(registrationNumber, file);
  }

  @Get(':id/logo')
  async getLogoFile(@Param('id') id: string, @Res() res: Response) {
    const result = await this.organizationService.getLogoStream(id);
    if (!result) {
      res.status(404).send('Logo not found');
      return;
    }
    res.set({
      'Content-Type': result.mimeType,
      'Cache-Control': 'public, max-age=3600',
      'ETag': `"${result.storagePath}"`, // Cache-busting: เปลี่ยน ETag เมื่อไฟล์เปลี่ยน
    });
    result.stream.pipe(res);
  }

  @Delete(':id/logo')
  deleteLogo(@Param('id') id: string) {
    return this.organizationService.deleteLogo(id);
  }

  // ==================== Document & Folder CRUD ====================

  @Get(':id/documents')
  getDocuments(@Param('id') id: string, @Query('parentId') parentId?: string) {
    return this.organizationService.getDocuments(id, parentId);
  }

  @Post(':id/folders')
  createFolder(@Body() createDto: CreateFolderDto) {
    return this.organizationService.createFolder(createDto);
  }

  @Put('folders/:folderId')
  updateFolder(
    @Param('folderId') folderId: string,
    @Body() updateDto: UpdateFolderDto,
  ) {
    return this.organizationService.updateFolder(folderId, updateDto);
  }

  @Delete('folders/:folderId')
  removeFolder(@Param('folderId') folderId: string) {
    return this.organizationService.removeFolder(folderId);
  }

  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file'))
  uploadDocument(
    @Param('id') id: string,
    @Body('parentId') parentId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.organizationService.uploadDocument(id, file, parentId);
  }

  @Put('documents/:documentId/move')
  moveDocument(
    @Param('documentId') documentId: string,
    @Body('newParentId') newParentId: string,
  ) {
    return this.organizationService.moveDocument(documentId, newParentId);
  }

  @Get('documents/:documentId/download')
  async getDocumentFile(@Param('documentId') documentId: string, @Res() res: Response) {
    const result = await this.organizationService.getDocumentStream(documentId);
    res.set({
      'Content-Type': result.mimeType,
      'Content-Disposition': `inline; filename="${encodeURIComponent(result.originalName)}"`,
      'Cache-Control': 'public, max-age=3600',
    });
    result.stream.pipe(res);
  }

  @Delete('documents/:documentId')
  removeDocument(@Param('documentId') documentId: string) {
    return this.organizationService.removeDocument(documentId);
  }

  // ==================== MetadataDocument CRUD (metadata_documents table) ====================

  @Get(':id/metadata-docs')
  getMetadataDocsList(
    @Param('id') id: string,
    @Query('category') category?: string,
  ) {
    return this.organizationService.getMetadataDocsList(id, category);
  }

  @Get('metadata-docs/:docId')
  getMetadataDoc(@Param('docId') docId: string) {
    return this.organizationService.getMetadataDoc(docId);
  }

  @Post(':id/metadata-docs')
  @UseInterceptors(FileInterceptor('file'))
  uploadMetadataDoc(
    @Param('id') id: string,
    @Body('name') name: string,
    @Body('category') category: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.organizationService.uploadMetadataDoc(id, file, name, category);
  }

  @Put('metadata-docs/:docId')
  updateMetadataDoc(
    @Param('docId') docId: string,
    @Body() updateDto: UpdateMetadataDocumentDto,
  ) {
    return this.organizationService.updateMetadataDoc(docId, updateDto);
  }

  @Delete('metadata-docs/:docId')
  deleteMetadataDoc(@Param('docId') docId: string) {
    return this.organizationService.deleteMetadataDoc(docId);
  }

  @Get('metadata-docs/:docId/download')
  async getMetadataDocFile(@Param('docId') docId: string, @Res() res: Response) {
    const result = await this.organizationService.getMetadataDocStream(docId);
    res.set({
      'Content-Type': result.mimeType,
      'Content-Disposition': `inline; filename="${encodeURIComponent(result.name)}"`,
      'Cache-Control': 'public, max-age=3600',
    });
    result.stream.pipe(res);
  }
}
