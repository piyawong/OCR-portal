import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, IsNull } from 'typeorm';
import {
  Organization,
  OrganizationDocument,
  CharterSection,
  CharterArticle,
  CommitteeMember,
  MetadataDocument,
} from './entities';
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
  CreateMetadataDocumentDto,
  UpdateMetadataDocumentDto,
} from './dto/create-organization.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class OrganizationService implements OnModuleInit {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(OrganizationDocument)
    private readonly documentRepository: Repository<OrganizationDocument>,
    @InjectRepository(CharterSection)
    private readonly sectionRepository: Repository<CharterSection>,
    @InjectRepository(CharterArticle)
    private readonly articleRepository: Repository<CharterArticle>,
    @InjectRepository(CommitteeMember)
    private readonly memberRepository: Repository<CommitteeMember>,
    @InjectRepository(MetadataDocument)
    private readonly metadataDocRepository: Repository<MetadataDocument>,
    private readonly storageService: StorageService,
  ) {}

  async onModuleInit() {
    const count = await this.organizationRepository.count();
    if (count === 0) {
      await this.seedData();
    }
  }

  private async seedData() {
    // Seed มูลนิธิ (Foundation) - มูลนิธิสนิท บุญเถื่อน
    const foundation: CreateOrganizationDto = {
      name: 'มูลนิธิสนิท บุญเถื่อน',
      type: 'มูลนิธิ',
      shortName: 'ม.ส.บ.',
      address:
        'โรงเรียนวัดปากบึง เลขที่ 46 หมู่ 4 แขวงคลองสองต้นนุ่น เขตลาดกระบัง กรุงเทพมหานคร',
      registrationNumber: 'กท.1108',
      logoDescription:
        'วงกลม 2 ชั้น ชั้นนอกเป็นข้อความ มูลนิธิ สนิท บุญเถื่อน กรุงเทพมหานคร ชั้นในมีรูปดอกบัวบาน',
    };

    const savedFoundation = await this.organizationRepository.save(
      this.organizationRepository.create(foundation),
    );

    // Seed charter sections for มูลนิธิ
    const sections = [
      { number: '๑', title: 'ชื่อ เครื่องหมายและสำนักงาน' },
      { number: '๒', title: 'วัตถุประสงค์' },
      { number: '๓', title: 'ทุนทรัพย์ ทรัพย์สิน และการได้มาซึ่งทรัพย์สิน' },
      { number: '๔', title: 'คุณสมบัติ และการพ้นจากตำแหน่งของกรรมการ' },
      { number: '๕', title: 'การดำเนินงานของคณะกรรมการมูลนิธิ' },
      { number: '๖', title: 'อำนาจหน้าที่คณะกรรมการมูลนิธิ' },
      { number: '๗', title: 'อนุกรรมการ' },
      { number: '๘', title: 'การประชุมคณะกรรมการมูลนิธิ' },
      { number: '๙', title: 'การเงิน' },
      { number: '๑๐', title: 'การแก้ไขเพิ่มเติมข้อบังคับ' },
      { number: '๑๑', title: 'การเลิกมูลนิธิ' },
    ];

    for (let i = 0; i < sections.length; i++) {
      const section = await this.sectionRepository.save(
        this.sectionRepository.create({
          organizationId: savedFoundation.id,
          number: sections[i].number,
          title: sections[i].title,
          sortOrder: i + 1,
        }),
      );

      // Add sample articles for section 1
      if (sections[i].number === '๑') {
        const articles = [
          {
            number: '๑',
            content: 'มูลนิธินี้มีชื่อว่า "สนิท บุญเถื่อน" ชื่อย่อว่า ม.ส.บ.',
          },
          {
            number: '๒',
            content:
              'เครื่องหมายของมูลนิธิมีลักษณะเป็นรูปวงกลม 2 ชั้น ชั้นนอกเป็นข้อความ มูลนิธิ สนิท บุญเถื่อน กรุงเทพมหานคร ชั้นในมีรูปดอกบัวบาน',
          },
          {
            number: '๓',
            content:
              'สำนักงานของมูลนิธิตั้งอยู่ ณ โรงเรียนวัดปากบึง เลขที่ 46 หมู่ 4 แขวงคลองสองต้นนุ่น เขตลาดกระบัง กรุงเทพมหานคร',
          },
        ];

        for (let j = 0; j < articles.length; j++) {
          await this.articleRepository.save(
            this.articleRepository.create({
              sectionId: section.id,
              number: articles[j].number,
              content: articles[j].content,
              sortOrder: j + 1,
            }),
          );
        }
      }

      // Add sample articles for section 2 (วัตถุประสงค์)
      if (sections[i].number === '๒') {
        const articles = [
          {
            number: '๔',
            content: `วัตถุประสงค์ของมูลนิธิ เพื่อ
๔.๑ เพื่อส่งเสริมและสนับสนุนการศึกษาของโรงเรียน และเด็กนักเรียน นิสิต นักศึกษา
๔.๒ เพื่อส่งเสริมและสนับสนุนอุปกรณ์การเรียน การสอน และกิจกรรมต่าง ๆ ของโรงเรียน
๔.๓ เพื่อเป็นทุนการศึกษาแก่นักเรียน นักศึกษาที่เรียนดี แต่ขาดแคลนทุนทรัพย์
๔.๔ ส่งเสริมการศึกษา การกีฬา ศาสนา และส่งเสริมงานวัฒนธรรม
๔.๕ ดำเนินการเพื่อสาธารณประโยชน์ หรือร่วมมือกับองค์การการกุศลอื่น ๆ เพื่อสาธารณประโยชน์
๔.๖ ไม่ดำเนินการเกี่ยวข้องกับการเมืองแต่ประการใด`,
          },
        ];

        for (let j = 0; j < articles.length; j++) {
          await this.articleRepository.save(
            this.articleRepository.create({
              sectionId: section.id,
              number: articles[j].number,
              content: articles[j].content,
              sortOrder: j + 1,
            }),
          );
        }
      }
    }

    // Seed committee members for มูลนิธิ
    const members = [
      {
        name: 'นางสาวสนิท บุญเถื่อน',
        address: '1/2 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-2377',
        position: 'ประธานกรรมการ',
      },
      {
        name: 'นางสุดใจ สุ่มหิรัญ',
        address: '1 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-2052',
        position: 'รองประธานกรรมการ',
      },
      {
        name: 'นางทองใบ พ่วงรอด',
        address: '1/1 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-2051',
        position: 'รองประธานกรรมการ',
      },
      {
        name: 'นายปรีชา สุ่มหิรัญ',
        address: '3/29 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-1216',
        position: 'กรรมการ',
      },
      {
        name: 'นางกิตติธร เฉลิมนุกูล',
        address: '1/1 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-2051',
        position: 'กรรมการ',
      },
      {
        name: 'นางสุคี หินสูงเนิน',
        address: '30/4 หมู่ 4 แขวงคลองสองต้นนุ่น เขตลาดกระบัง กรุงเทพมหานคร',
        phone: '02-543-9844',
        position: 'กรรมการและเลขานุการ',
      },
      {
        name: 'นายเนวัฒน์ สุ่มหิรัญ',
        address: '3/11 หมู่ 16 แขวงแสนแสบ เขตมีนบุรี กรุงเทพมหานคร',
        phone: '02-915-1272',
        position: 'กรรมการและเหรัญญิก',
      },
    ];

    for (let i = 0; i < members.length; i++) {
      await this.memberRepository.save(
        this.memberRepository.create({
          organizationId: savedFoundation.id,
          ...members[i],
          sortOrder: i + 1,
        }),
      );
    }

    // Seed สมาคม (Associations)
    const associations = [
      {
        name: 'สมาคมนักบัญชีและผู้สอบบัญชีรับอนุญาตแห่งประเทศไทย',
        type: 'สมาคม',
        description: 'สมาคมวิชาชีพด้านการบัญชีและการสอบบัญชี',
        address: '133 ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110',
        phone: '02-685-2500',
        email: 'info@tfac.or.th',
      },
      {
        name: 'สมาคมธนาคารไทย',
        type: 'สมาคม',
        description: 'สมาคมที่รวบรวมธนาคารพาณิชย์ในประเทศไทย',
        address: '195/6 อาคารเลครัชดา เขตคลองเตย กรุงเทพฯ 10110',
        phone: '02-264-0883',
        email: 'contact@tba.or.th',
      },
      {
        name: 'สมาคมประกันวินาศภัยไทย',
        type: 'สมาคม',
        description: 'สมาคมที่ดูแลธุรกิจประกันวินาศภัยในประเทศไทย',
        address: '223 ซอยร่วมฤดี ถนนวิทยุ เขตปทุมวัน กรุงเทพฯ 10330',
        phone: '02-256-6032',
        email: 'info@tgia.org',
      },
    ];

    for (const assoc of associations) {
      await this.organizationRepository.save(
        this.organizationRepository.create(assoc),
      );
    }

    console.log('Organization data seeded successfully (มูลนิธิ + สมาคม)');
  }

  async create(createDto: CreateOrganizationDto): Promise<Organization> {
    // Extract nested data
    const { charterSections, committeeMembers, ...organizationData } = createDto;

    // Create organization
    const organization = this.organizationRepository.create(organizationData);
    const savedOrg = await this.organizationRepository.save(organization);

    // Create charter sections if provided (typically for type="มูลนิธิ")
    if (charterSections && charterSections.length > 0) {
      for (let i = 0; i < charterSections.length; i++) {
        const sectionData = charterSections[i];
        const { articles, ...sectionFields } = sectionData;

        const section = this.sectionRepository.create({
          organizationId: savedOrg.id,
          ...sectionFields,
          sortOrder: sectionFields.sortOrder ?? i + 1,
        });
        const savedSection = await this.sectionRepository.save(section);

        // Create articles if provided
        if (articles && articles.length > 0) {
          for (let j = 0; j < articles.length; j++) {
            const articleData = articles[j];
            const { subItems, ...articleFields } = articleData;

            const article = this.articleRepository.create({
              sectionId: savedSection.id,
              ...articleFields,
              sortOrder: articleFields.sortOrder ?? j + 1,
            });
            const savedArticle = await this.articleRepository.save(article);

            // Create subItems if provided
            if (subItems && subItems.length > 0) {
              for (let k = 0; k < subItems.length; k++) {
                const subItem = this.articleRepository.create({
                  sectionId: savedSection.id,
                  parentId: savedArticle.id,
                  number: subItems[k].number,
                  content: subItems[k].content,
                  sortOrder: subItems[k].sortOrder ?? k + 1,
                });
                await this.articleRepository.save(subItem);
              }
            }
          }
        }
      }
    }

    // Create committee members if provided
    if (committeeMembers && committeeMembers.length > 0) {
      for (let i = 0; i < committeeMembers.length; i++) {
        const member = this.memberRepository.create({
          organizationId: savedOrg.id,
          ...committeeMembers[i],
          sortOrder: committeeMembers[i].sortOrder ?? i + 1,
        });
        await this.memberRepository.save(member);
      }
    }

    // Return complete organization with nested data
    return this.findOne(savedOrg.id);
  }

  /**
   * Upsert organization using registrationNumber as unique key.
   * If organization with same registrationNumber exists, update it.
   * Otherwise, create a new one.
   */
  async upsert(createDto: CreateOrganizationDto): Promise<{ organization: Organization; isNew: boolean }> {
    const { registrationNumber, charterSections, committeeMembers, ...organizationData } = createDto;

    // Check if organization with same registrationNumber exists
    let existingOrg: Organization | null = null;
    if (registrationNumber) {
      existingOrg = await this.organizationRepository.findOne({
        where: { registrationNumber },
      });
    }

    if (existingOrg) {
      // Update existing organization
      Object.assign(existingOrg, organizationData, { registrationNumber });
      await this.organizationRepository.save(existingOrg);

      // Update charter sections if provided
      if (charterSections && charterSections.length > 0) {
        // Remove existing sections (cascade will remove articles)
        await this.sectionRepository.delete({ organizationId: existingOrg.id });

        // Create new sections
        for (let i = 0; i < charterSections.length; i++) {
          const sectionData = charterSections[i];
          const { articles, ...sectionFields } = sectionData;

          const section = this.sectionRepository.create({
            organizationId: existingOrg.id,
            ...sectionFields,
            sortOrder: sectionFields.sortOrder ?? i + 1,
          });
          const savedSection = await this.sectionRepository.save(section);

          if (articles && articles.length > 0) {
            for (let j = 0; j < articles.length; j++) {
              const articleData = articles[j];
              const { subItems, ...articleFields } = articleData;

              const article = this.articleRepository.create({
                sectionId: savedSection.id,
                ...articleFields,
                sortOrder: articleFields.sortOrder ?? j + 1,
              });
              const savedArticle = await this.articleRepository.save(article);

              if (subItems && subItems.length > 0) {
                for (let k = 0; k < subItems.length; k++) {
                  const subItem = this.articleRepository.create({
                    sectionId: savedSection.id,
                    parentId: savedArticle.id,
                    number: subItems[k].number,
                    content: subItems[k].content,
                    sortOrder: subItems[k].sortOrder ?? k + 1,
                  });
                  await this.articleRepository.save(subItem);
                }
              }
            }
          }
        }
      }

      // Update committee members if provided
      if (committeeMembers && committeeMembers.length > 0) {
        // Remove existing members
        await this.memberRepository.delete({ organizationId: existingOrg.id });

        // Create new members
        for (let i = 0; i < committeeMembers.length; i++) {
          const member = this.memberRepository.create({
            organizationId: existingOrg.id,
            ...committeeMembers[i],
            sortOrder: committeeMembers[i].sortOrder ?? i + 1,
          });
          await this.memberRepository.save(member);
        }
      }

      return { organization: await this.findOne(existingOrg.id), isNew: false };
    } else {
      // Create new organization
      const newOrg = await this.create(createDto);
      return { organization: newOrg, isNew: true };
    }
  }

  async findAll(params?: {
    search?: string;
    type?: string;
    isCancelled?: boolean;
  }): Promise<Organization[]> {
    const where: any = {};

    // Build where conditions
    if (params?.search) {
      where.name = Like(`%${params.search}%`);
    }
    if (params?.type) {
      where.type = params.type;
    }
    if (params?.isCancelled !== undefined) {
      where.isCancelled = params.isCancelled;
    }

    return this.organizationRepository.find({
      where,
      relations: ['documents'],
      order: {
        name: 'ASC',
        createdAt: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { id },
      relations: [
        'documents',
        'charterSections',
        'charterSections.articles',
        'charterSections.articles.subItems',
        'committeeMembers',
      ],
    });
    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    // Sort sections and articles
    if (organization.charterSections) {
      organization.charterSections.sort((a, b) => a.sortOrder - b.sortOrder);
      organization.charterSections.forEach((section) => {
        if (section.articles) {
          // Filter to only show parent articles (no parentId)
          section.articles = section.articles.filter((a) => !a.parentId);
          section.articles.sort((a, b) => a.sortOrder - b.sortOrder);
          // Sort subItems
          section.articles.forEach((article) => {
            if (article.subItems) {
              article.subItems.sort((a, b) => a.sortOrder - b.sortOrder);
            }
          });
        }
      });
    }

    if (organization.committeeMembers) {
      organization.committeeMembers.sort((a, b) => a.sortOrder - b.sortOrder);
    }

    return organization;
  }

  async update(id: string, updateDto: UpdateOrganizationDto): Promise<Organization> {
    const organization = await this.findOne(id);
    Object.assign(organization, updateDto);
    return this.organizationRepository.save(organization);
  }

  async remove(id: string): Promise<void> {
    const organization = await this.findOne(id);

    // Delete logo from storage if exists
    if (organization.logoStoragePath) {
      try {
        await this.storageService.deleteFile(organization.logoStoragePath);
      } catch (error) {
        console.error('Failed to delete logo from storage:', error);
      }
    }

    // Delete all documents from storage
    const allDocs = await this.documentRepository.find({
      where: { organizationId: id },
    });

    for (const doc of allDocs) {
      if (!doc.isFolder && doc.storagePath) {
        try {
          await this.storageService.deleteFile(doc.storagePath);
        } catch (error) {
          console.error(`Failed to delete document ${doc.id} from storage:`, error);
        }
      }
    }

    // Delete organization (cascade will delete related entities in DB)
    await this.organizationRepository.remove(organization);
  }

  // ==================== Charter Section CRUD ====================

  async getCharter(organizationId: string) {
    const sections = await this.sectionRepository.find({
      where: { organizationId },
      relations: ['articles', 'articles.subItems'],
      order: { sortOrder: 'ASC' },
    });

    sections.forEach((section) => {
      if (section.articles) {
        section.articles = section.articles.filter((a) => !a.parentId);
        section.articles.sort((a, b) => a.sortOrder - b.sortOrder);
        section.articles.forEach((article) => {
          if (article.subItems) {
            article.subItems.sort((a, b) => a.sortOrder - b.sortOrder);
          }
        });
      }
    });

    return sections;
  }

  async createSection(
    organizationId: string,
    createDto: CreateCharterSectionDto,
  ): Promise<CharterSection> {
    await this.findOne(organizationId); // Validate organization exists

    const maxOrder = await this.sectionRepository
      .createQueryBuilder('s')
      .where('s.organizationId = :organizationId', { organizationId })
      .select('MAX(s.sortOrder)', 'max')
      .getRawOne();

    const section = this.sectionRepository.create({
      organizationId,
      ...createDto,
      sortOrder: createDto.sortOrder ?? (maxOrder?.max || 0) + 1,
    });
    return this.sectionRepository.save(section);
  }

  async updateSection(
    sectionId: string,
    updateDto: UpdateCharterSectionDto,
  ): Promise<CharterSection> {
    const section = await this.sectionRepository.findOne({
      where: { id: sectionId },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${sectionId} not found`);
    }
    Object.assign(section, updateDto);
    return this.sectionRepository.save(section);
  }

  async removeSection(sectionId: string): Promise<void> {
    const section = await this.sectionRepository.findOne({
      where: { id: sectionId },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${sectionId} not found`);
    }
    await this.sectionRepository.remove(section);
  }

  // ==================== Charter Article CRUD ====================

  async createArticle(
    sectionId: string,
    createDto: CreateCharterArticleDto,
  ): Promise<CharterArticle> {
    const section = await this.sectionRepository.findOne({
      where: { id: sectionId },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${sectionId} not found`);
    }

    const maxOrder = await this.articleRepository
      .createQueryBuilder('a')
      .where('a.sectionId = :sectionId', { sectionId })
      .andWhere('a.parentId IS NULL')
      .select('MAX(a.sortOrder)', 'max')
      .getRawOne();

    const { subItems, ...articleData } = createDto;

    const article = this.articleRepository.create({
      sectionId,
      ...articleData,
      sortOrder: createDto.sortOrder ?? (maxOrder?.max || 0) + 1,
    });
    const savedArticle = await this.articleRepository.save(article);

    // Create subItems if provided
    if (subItems && subItems.length > 0) {
      for (let i = 0; i < subItems.length; i++) {
        const subItem = this.articleRepository.create({
          sectionId,
          parentId: savedArticle.id,
          number: subItems[i].number,
          content: subItems[i].content,
          sortOrder: subItems[i].sortOrder ?? i + 1,
        });
        await this.articleRepository.save(subItem);
      }
    }

    // Return article with subItems
    const result = await this.articleRepository.findOne({
      where: { id: savedArticle.id },
      relations: ['subItems'],
    });
    return result!;
  }

  async updateArticle(
    articleId: string,
    updateDto: UpdateCharterArticleDto,
  ): Promise<CharterArticle> {
    const article = await this.articleRepository.findOne({
      where: { id: articleId },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }
    Object.assign(article, updateDto);
    return this.articleRepository.save(article);
  }

  async removeArticle(articleId: string): Promise<void> {
    const article = await this.articleRepository.findOne({
      where: { id: articleId },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }
    await this.articleRepository.remove(article);
  }

  // ==================== Committee Member CRUD ====================

  async getCommitteeMembers(organizationId: string) {
    return this.memberRepository.find({
      where: { organizationId },
      order: { sortOrder: 'ASC' },
    });
  }

  async createMember(
    organizationId: string,
    createDto: CreateCommitteeMemberDto,
  ): Promise<CommitteeMember> {
    await this.findOne(organizationId); // Validate organization exists

    const maxOrder = await this.memberRepository
      .createQueryBuilder('m')
      .where('m.organizationId = :organizationId', { organizationId })
      .select('MAX(m.sortOrder)', 'max')
      .getRawOne();

    const member = this.memberRepository.create({
      organizationId,
      ...createDto,
      sortOrder: createDto.sortOrder ?? (maxOrder?.max || 0) + 1,
    });
    return this.memberRepository.save(member);
  }

  async updateMember(
    memberId: string,
    updateDto: UpdateCommitteeMemberDto,
  ): Promise<CommitteeMember> {
    const member = await this.memberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) {
      throw new NotFoundException(`Member with ID ${memberId} not found`);
    }
    Object.assign(member, updateDto);
    return this.memberRepository.save(member);
  }

  async removeMember(memberId: string): Promise<void> {
    const member = await this.memberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) {
      throw new NotFoundException(`Member with ID ${memberId} not found`);
    }
    await this.memberRepository.remove(member);
  }

  // ==================== Document & Folder Management ====================

  async getDocuments(organizationId: string, parentId?: string) {
    return this.documentRepository.find({
      where: {
        organizationId,
        parentId: parentId ?? IsNull(),
      },
      relations: ['children'],
      order: {
        isFolder: 'DESC',
        name: 'ASC',
      },
    });
  }

  async createFolder(createDto: CreateFolderDto): Promise<OrganizationDocument> {
    const organization = await this.findOne(createDto.organizationId);

    // Validate parent exists if provided
    if (createDto.parentId) {
      const parent = await this.documentRepository.findOne({
        where: { id: createDto.parentId, organizationId: organization.id },
      });
      if (!parent) {
        throw new NotFoundException(`Parent folder with ID ${createDto.parentId} not found`);
      }
      if (!parent.isFolder) {
        throw new Error('Parent must be a folder');
      }
    }

    const folder = this.documentRepository.create({
      organizationId: organization.id,
      parentId: createDto.parentId || null,
      isFolder: true,
      name: createDto.name,
    });

    return this.documentRepository.save(folder);
  }

  async updateFolder(folderId: string, updateDto: UpdateFolderDto): Promise<OrganizationDocument> {
    const folder = await this.documentRepository.findOne({
      where: { id: folderId },
    });
    if (!folder) {
      throw new NotFoundException(`Folder with ID ${folderId} not found`);
    }
    if (!folder.isFolder) {
      throw new Error('Target is not a folder');
    }

    if (updateDto.name) {
      folder.name = updateDto.name;
    }
    if (updateDto.parentId !== undefined) {
      // Validate new parent
      if (updateDto.parentId) {
        const parent = await this.documentRepository.findOne({
          where: { id: updateDto.parentId, organizationId: folder.organizationId },
        });
        if (!parent) {
          throw new NotFoundException(`Parent folder with ID ${updateDto.parentId} not found`);
        }
        if (!parent.isFolder) {
          throw new Error('Parent must be a folder');
        }
        // Prevent circular reference
        if (updateDto.parentId === folderId) {
          throw new Error('Cannot move folder into itself');
        }
      }
      folder.parentId = updateDto.parentId || null;
    }

    return this.documentRepository.save(folder);
  }

  async removeFolder(folderId: string): Promise<void> {
    const folder = await this.documentRepository.findOne({
      where: { id: folderId },
      relations: ['children'],
    });
    if (!folder) {
      throw new NotFoundException(`Folder with ID ${folderId} not found`);
    }
    if (!folder.isFolder) {
      throw new Error('Target is not a folder');
    }

    // Recursively delete all children
    if (folder.children && folder.children.length > 0) {
      for (const child of folder.children) {
        if (child.isFolder) {
          await this.removeFolder(child.id);
        } else {
          await this.removeDocument(child.id);
        }
      }
    }

    await this.documentRepository.remove(folder);
  }

  async uploadDocument(
    organizationId: string,
    file: Express.Multer.File,
    parentId?: string,
  ): Promise<OrganizationDocument> {
    const organization = await this.findOne(organizationId);

    // Validate parent exists if provided
    if (parentId) {
      const parent = await this.documentRepository.findOne({
        where: { id: parentId, organizationId: organization.id },
      });
      if (!parent) {
        throw new NotFoundException(`Parent folder with ID ${parentId} not found`);
      }
      if (!parent.isFolder) {
        throw new Error('Parent must be a folder');
      }
    }

    const storagePath = await this.storageService.uploadFile(file);

    // Decode filename from latin1 to utf8 for proper Thai character support
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');

    const document = this.documentRepository.create({
      organizationId: organization.id,
      parentId: parentId || null,
      isFolder: false,
      name: originalName,
      storagePath,
      mimeType: file.mimetype,
      size: file.size,
    });

    return this.documentRepository.save(document);
  }

  async moveDocument(documentId: string, newParentId?: string): Promise<OrganizationDocument> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });
    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }

    // Validate new parent exists if provided
    if (newParentId) {
      const parent = await this.documentRepository.findOne({
        where: { id: newParentId, organizationId: document.organizationId },
      });
      if (!parent) {
        throw new NotFoundException(`Parent folder with ID ${newParentId} not found`);
      }
      if (!parent.isFolder) {
        throw new Error('Parent must be a folder');
      }
      // Prevent circular reference for folders
      if (document.isFolder && newParentId === documentId) {
        throw new Error('Cannot move folder into itself');
      }
    }

    document.parentId = newParentId || null;
    return this.documentRepository.save(document);
  }

  async getDocumentDownloadUrl(documentId: string): Promise<string> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });
    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }
    return this.storageService.getPresignedUrl(document.storagePath);
  }

  async getDocumentStream(documentId: string): Promise<{ stream: import('stream').Readable; mimeType: string; originalName: string }> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });
    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }
    if (document.isFolder) {
      throw new Error('Cannot download a folder');
    }
    const stream = await this.storageService.getFileStream(document.storagePath);
    return { stream, mimeType: document.mimeType, originalName: document.name };
  }

  async removeDocument(documentId: string): Promise<void> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });
    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }
    if (document.isFolder) {
      throw new Error('Use removeFolder to delete folders');
    }

    // Delete from storage
    if (document.storagePath) {
      try {
        await this.storageService.deleteFile(document.storagePath);
      } catch (error) {
        console.error('Failed to delete document from storage:', error);
      }
    }

    await this.documentRepository.remove(document);
  }

  // ==================== Logo Upload ====================

  async uploadLogo(
    organizationId: string,
    file: Express.Multer.File,
  ): Promise<Organization> {
    const organization = await this.findOne(organizationId);

    // Delete old logo if exists
    if (organization.logoStoragePath) {
      try {
        await this.storageService.deleteFile(organization.logoStoragePath);
      } catch (error) {
        console.error('Failed to delete old logo:', error);
      }
    }

    const storagePath = await this.storageService.uploadFile(file);
    organization.logoStoragePath = storagePath;

    return this.organizationRepository.save(organization);
  }

  /**
   * Upsert logo using registrationNumber as unique key.
   * Finds organization by registrationNumber and uploads/replaces logo.
   */
  async upsertLogo(
    registrationNumber: string,
    file: Express.Multer.File,
  ): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { registrationNumber },
    });

    if (!organization) {
      throw new NotFoundException(
        `Organization with registrationNumber "${registrationNumber}" not found`,
      );
    }

    // Delete old logo if exists
    if (organization.logoStoragePath) {
      try {
        await this.storageService.deleteFile(organization.logoStoragePath);
      } catch (error) {
        console.error('Failed to delete old logo:', error);
      }
    }

    const storagePath = await this.storageService.uploadFile(file);
    organization.logoStoragePath = storagePath;

    return this.organizationRepository.save(organization);
  }

  async getLogoUrl(organizationId: string): Promise<string | null> {
    const organization = await this.findOne(organizationId);
    if (!organization.logoStoragePath) {
      return null;
    }
    return this.storageService.getPresignedUrl(organization.logoStoragePath);
  }

  async getLogoStream(organizationId: string): Promise<{ stream: import('stream').Readable; mimeType: string; storagePath: string } | null> {
    const organization = await this.findOne(organizationId);
    if (!organization.logoStoragePath) {
      return null;
    }
    const stream = await this.storageService.getFileStream(organization.logoStoragePath);
    const extension = organization.logoStoragePath.split('.').pop()?.toLowerCase();
    const mimeType = extension === 'png' ? 'image/png' :
                     extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg' :
                     extension === 'gif' ? 'image/gif' :
                     extension === 'webp' ? 'image/webp' : 'application/octet-stream';
    return { stream, mimeType, storagePath: organization.logoStoragePath };
  }

  async deleteLogo(organizationId: string): Promise<Organization> {
    const organization = await this.findOne(organizationId);

    if (organization.logoStoragePath) {
      try {
        await this.storageService.deleteFile(organization.logoStoragePath);
      } catch (error) {
        console.error('Failed to delete logo from storage:', error);
      }
      organization.logoStoragePath = null as any;
      return this.organizationRepository.save(organization);
    }

    return organization;
  }

  // ==================== MetadataDocument CRUD (metadata_documents table) ====================

  async getMetadataDocsList(organizationId: string, category?: string): Promise<MetadataDocument[]> {
    const where: any = { organizationId };
    if (category) {
      where.category = category;
    }
    return this.metadataDocRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async getMetadataDoc(docId: string): Promise<MetadataDocument> {
    const doc = await this.metadataDocRepository.findOne({
      where: { id: docId },
    });
    if (!doc) {
      throw new NotFoundException(`MetadataDocument with ID ${docId} not found`);
    }
    return doc;
  }

  async createMetadataDoc(createDto: CreateMetadataDocumentDto): Promise<MetadataDocument> {
    await this.findOne(createDto.organizationId); // Validate organization exists
    const doc = this.metadataDocRepository.create(createDto);
    return this.metadataDocRepository.save(doc);
  }

  async uploadMetadataDoc(
    organizationId: string,
    file: Express.Multer.File,
    name: string,
    category?: string,
  ): Promise<MetadataDocument> {
    await this.findOne(organizationId); // Validate organization exists

    const storagePath = await this.storageService.uploadFile(file);

    const doc = this.metadataDocRepository.create({
      organizationId,
      name,
      category,
      storagePath,
      mimeType: file.mimetype,
      size: file.size,
    });

    return this.metadataDocRepository.save(doc);
  }

  async updateMetadataDoc(docId: string, updateDto: UpdateMetadataDocumentDto): Promise<MetadataDocument> {
    const doc = await this.getMetadataDoc(docId);
    Object.assign(doc, updateDto);
    return this.metadataDocRepository.save(doc);
  }

  async deleteMetadataDoc(docId: string): Promise<void> {
    const doc = await this.getMetadataDoc(docId);

    // Delete file from storage if exists
    if (doc.storagePath) {
      try {
        await this.storageService.deleteFile(doc.storagePath);
      } catch (error) {
        console.error('Failed to delete document from storage:', error);
      }
    }

    await this.metadataDocRepository.remove(doc);
  }

  async getMetadataDocDownloadUrl(docId: string): Promise<string> {
    const doc = await this.getMetadataDoc(docId);
    if (!doc.storagePath) {
      throw new NotFoundException('MetadataDocument has no file attached');
    }
    return this.storageService.getPresignedUrl(doc.storagePath);
  }

  async getMetadataDocStream(docId: string): Promise<{ stream: import('stream').Readable; mimeType: string; name: string }> {
    const doc = await this.getMetadataDoc(docId);
    if (!doc.storagePath) {
      throw new NotFoundException('MetadataDocument has no file attached');
    }
    const stream = await this.storageService.getFileStream(doc.storagePath);
    return { stream, mimeType: doc.mimeType || 'application/octet-stream', name: doc.name };
  }
}
