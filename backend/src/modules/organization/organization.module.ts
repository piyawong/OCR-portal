import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import {
  Organization,
  OrganizationDocument,
  CharterSection,
  CharterArticle,
  CommitteeMember,
  MetadataDocument,
} from './entities';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      OrganizationDocument,
      CharterSection,
      CharterArticle,
      CommitteeMember,
      MetadataDocument,
    ]),
    StorageModule,
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
