import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { CharterSection } from './charter-section.entity';

@Entity('charter_articles')
export class CharterArticle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sectionId: string;

  @Column({ type: 'uuid', nullable: true })
  parentId: string;

  @Column({ type: 'varchar', length: 20 })
  number: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @ManyToOne(() => CharterSection, (section) => section.articles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sectionId' })
  section: CharterSection;

  @ManyToOne(() => CharterArticle, (article) => article.subItems, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parentId' })
  parent: CharterArticle;

  @OneToMany(() => CharterArticle, (article) => article.parent)
  subItems: CharterArticle[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
