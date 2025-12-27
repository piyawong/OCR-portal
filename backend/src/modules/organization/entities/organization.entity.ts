import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { OrganizationDocument } from './organization-document.entity';
import { CharterSection } from './charter-section.entity';
import { CommitteeMember } from './committee-member.entity';
import { MetadataDocument } from './metadata-document.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  type: string; // "มูลนิธิ" or "สมาคม"

  @Column({ type: 'boolean', default: false })
  isCancelled: boolean;

  // Common fields
  @Column({ type: 'text', nullable: true })
  address: string;

  // Foundation-specific fields
  @Column({ type: 'varchar', length: 50, nullable: true })
  shortName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logoUrl: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logoStoragePath: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  registrationNumber: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  districtOffice: string;

  @Column({ type: 'text', nullable: true })
  logoDescription: string;

  // Association-specific fields
  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  // Relations
  @OneToMany(() => OrganizationDocument, (doc) => doc.organization)
  documents: OrganizationDocument[];

  @OneToMany(() => CharterSection, (section) => section.organization)
  charterSections: CharterSection[];

  @OneToMany(() => CommitteeMember, (member) => member.organization)
  committeeMembers: CommitteeMember[];

  @OneToMany(() => MetadataDocument, (doc) => doc.organization)
  metadataDocs: MetadataDocument[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
