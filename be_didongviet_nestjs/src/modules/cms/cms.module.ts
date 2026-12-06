import { Module } from '@nestjs/common';
import { BannerModule } from './banner/banner.module';
import { BlogModule } from './blog/blog.module';
import { ContactModule } from './contact/contact.module';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [BannerModule, BlogModule, ContactModule, ReviewModule],
  exports: [BannerModule, BlogModule, ContactModule, ReviewModule],
})
export class CmsModule {}
