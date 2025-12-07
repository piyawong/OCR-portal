import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { StorageService } from '../storage/storage.service';
import { Association } from '../association/entities/association.entity';

@Injectable()
export class DocumentService implements OnModuleInit {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    @InjectRepository(Association)
    private readonly associationRepository: Repository<Association>,
    private readonly storageService: StorageService,
  ) {}

  async onModuleInit() {
    // Wait a bit for associations to be seeded first
    setTimeout(async () => {
      const count = await this.documentRepository.count();
      if (count === 0) {
        await this.seedMockData();
      }
    }, 2000);
  }

  private async seedMockData() {
    const associations = await this.associationRepository.find();
    if (associations.length === 0) return;

    const mockDocuments = [
      {
        name: 'รายงานประจำปี 2567',
        originalName: 'annual_report_2567.pdf',
        description: 'รายงานประจำปีฉบับสมบูรณ์',
        storagePath: 'mock/annual_report_2567.pdf',
        mimeType: 'application/pdf',
        size: 2048000,
        extractedText: 'รายงานประจำปี 2567 ข้อมูลทางการเงิน...',
        associationId: associations[0].id,
      },
      {
        name: 'ระเบียบข้อบังคับสมาคม',
        originalName: 'association_rules.pdf',
        description: 'ระเบียบข้อบังคับของสมาคม',
        storagePath: 'mock/association_rules.pdf',
        mimeType: 'application/pdf',
        size: 512000,
        extractedText: 'ข้อบังคับสมาคม หมวดที่ 1 ชื่อ ตรา และสำนักงาน...',
        associationId: associations[0].id,
      },
      {
        name: 'รายชื่อสมาชิก 2567',
        originalName: 'member_list_2567.pdf',
        description: 'รายชื่อสมาชิกประจำปี 2567',
        storagePath: 'mock/member_list_2567.pdf',
        mimeType: 'application/pdf',
        size: 1024000,
        extractedText: 'รายชื่อสมาชิกสมาคม...',
        associationId: associations[1].id,
      },
      {
        name: 'งบการเงิน ไตรมาส 3/2567',
        originalName: 'financial_q3_2567.pdf',
        description: 'งบการเงินไตรมาสที่ 3 ปี 2567',
        storagePath: 'mock/financial_q3_2567.pdf',
        mimeType: 'application/pdf',
        size: 768000,
        extractedText: 'งบดุล งบกำไรขาดทุน...',
        associationId: associations[1].id,
      },
      {
        name: 'คู่มือการดำเนินงาน',
        originalName: 'operation_manual.pdf',
        description: 'คู่มือการดำเนินงานสำหรับสมาชิก',
        storagePath: 'mock/operation_manual.pdf',
        mimeType: 'application/pdf',
        size: 3072000,
        extractedText: 'คู่มือการดำเนินงาน บทที่ 1 บทนำ...',
        associationId: associations[2].id,
      },
    ];

    for (const doc of mockDocuments) {
      await this.documentRepository.save(this.documentRepository.create(doc));
    }
    console.log('Mock documents data seeded successfully');
  }

  async create(
    createDocumentDto: CreateDocumentDto,
    file: Express.Multer.File,
  ): Promise<Document> {
    // Upload file to MinIO
    const storagePath = await this.storageService.uploadFile(file);

    // Create document record
    const document = this.documentRepository.create({
      ...createDocumentDto,
      originalName: file.originalname,
      storagePath,
      mimeType: file.mimetype,
      size: file.size,
    });

    return this.documentRepository.save(document);
  }

  async findAll(associationId?: string): Promise<Document[]> {
    const where = associationId ? { associationId } : {};
    return this.documentRepository.find({
      where,
      relations: ['association'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Document> {
    const document = await this.documentRepository.findOne({
      where: { id },
      relations: ['association'],
    });
    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }
    return document;
  }

  async update(
    id: string,
    updateDocumentDto: UpdateDocumentDto,
  ): Promise<Document> {
    const document = await this.findOne(id);
    Object.assign(document, updateDocumentDto);
    return this.documentRepository.save(document);
  }

  async remove(id: string): Promise<void> {
    const document = await this.findOne(id);
    // Delete from storage
    await this.storageService.deleteFile(document.storagePath);
    await this.documentRepository.remove(document);
  }

  async getDownloadUrl(id: string): Promise<string> {
    const document = await this.findOne(id);
    return this.storageService.getPresignedUrl(document.storagePath);
  }

  async getFileStream(id: string) {
    const document = await this.findOne(id);
    const stream = await this.storageService.getFileStream(document.storagePath);
    return { stream, document };
  }
}
