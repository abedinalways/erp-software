import { Module } from '@nestjs/common';
import { BuyingHousesController } from './buying-houses.controller';
import { BuyingHousesService } from './buying-houses.service';

@Module({
  controllers: [BuyingHousesController],
  providers: [BuyingHousesService],
  exports: [BuyingHousesService],
})
export class BuyingHousesModule {}
