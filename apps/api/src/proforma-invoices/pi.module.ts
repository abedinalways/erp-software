import { Module } from '@nestjs/common';
import { ProformaInvoicesController } from './pi.controller';
import { ProformaInvoicesService } from './pi.service';

@Module({
  controllers: [ProformaInvoicesController],
  providers: [ProformaInvoicesService],
  exports: [ProformaInvoicesService],
})
export class ProformaInvoicesModule {}
