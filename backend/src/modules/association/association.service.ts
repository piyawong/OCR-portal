import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Association } from './entities/association.entity';
import { CreateAssociationDto } from './dto/create-association.dto';
import { UpdateAssociationDto } from './dto/update-association.dto';

@Injectable()
export class AssociationService implements OnModuleInit {
  constructor(
    @InjectRepository(Association)
    private readonly associationRepository: Repository<Association>,
  ) {}

  async onModuleInit() {
    // Insert mock data if table is empty
    const count = await this.associationRepository.count();
    if (count === 0) {
      await this.seedMockData();
    }
  }

  private async seedMockData() {
    const mockAssociations: CreateAssociationDto[] = [
      {
        name: 'สมาคมนักบัญชีและผู้สอบบัญชีรับอนุญาตแห่งประเทศไทย',
        description: 'สมาคมวิชาชีพด้านการบัญชีและการสอบบัญชี',
        address: '133 ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110',
        phone: '02-685-2500',
        email: 'info@tfac.or.th',
      },
      {
        name: 'สมาคมธนาคารไทย',
        description: 'สมาคมที่รวบรวมธนาคารพาณิชย์ในประเทศไทย',
        address: '195/6 อาคารเลครัชดา เขตคลองเตย กรุงเทพฯ 10110',
        phone: '02-264-0883',
        email: 'contact@tba.or.th',
      },
      {
        name: 'สมาคมประกันวินาศภัยไทย',
        description: 'สมาคมที่ดูแลธุรกิจประกันวินาศภัยในประเทศไทย',
        address: '223 ซอยร่วมฤดี ถนนวิทยุ เขตปทุมวัน กรุงเทพฯ 10330',
        phone: '02-256-6032',
        email: 'info@tgia.org',
      },
      {
        name: 'สมาคมส่งเสริมผู้ลงทุนไทย',
        description: 'สมาคมที่ส่งเสริมและพัฒนานักลงทุนไทย',
        address: '93 ถนนรัชดาภิเษก เขตดินแดง กรุงเทพฯ 10400',
        phone: '02-276-8411',
        email: 'investor@thaiinvestors.com',
      },
      {
        name: 'สมาคมบริษัทจดทะเบียนไทย',
        description: 'สมาคมของบริษัทที่จดทะเบียนในตลาดหลักทรัพย์',
        address: '93 ถนนรัชดาภิเษก เขตดินแดง กรุงเทพฯ 10400',
        phone: '02-009-9191',
        email: 'info@thailca.com',
      },
    ];

    for (const association of mockAssociations) {
      await this.associationRepository.save(
        this.associationRepository.create(association),
      );
    }
    console.log('Mock associations data seeded successfully');
  }

  async create(createAssociationDto: CreateAssociationDto): Promise<Association> {
    const association = this.associationRepository.create(createAssociationDto);
    return this.associationRepository.save(association);
  }

  async findAll(search?: string): Promise<Association[]> {
    if (search) {
      return this.associationRepository.find({
        where: { name: Like(`%${search}%`) },
        relations: ['documents'],
        order: { createdAt: 'DESC' },
      });
    }
    return this.associationRepository.find({
      relations: ['documents'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Association> {
    const association = await this.associationRepository.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!association) {
      throw new NotFoundException(`Association with ID ${id} not found`);
    }
    return association;
  }

  async update(
    id: string,
    updateAssociationDto: UpdateAssociationDto,
  ): Promise<Association> {
    const association = await this.findOne(id);
    Object.assign(association, updateAssociationDto);
    return this.associationRepository.save(association);
  }

  async remove(id: string): Promise<void> {
    const association = await this.findOne(id);
    await this.associationRepository.remove(association);
  }
}
