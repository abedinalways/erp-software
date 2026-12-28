import { Module } from '@nestjs/common';
import { ItemCatalogueController } from './item-catalogue.controller';
import { ItemCatalogueService } from './item-catalogue.service';
import { RmCatalogueController } from './rm-catalogue.controller';
import { RmCatalogueService } from './rm-catalogue.service';

@Module({
  controllers: [ItemCatalogueController, RmCatalogueController],
  providers: [ItemCatalogueService, RmCatalogueService],
  exports: [ItemCatalogueService, RmCatalogueService],
})
export class CataloguesModule {}
