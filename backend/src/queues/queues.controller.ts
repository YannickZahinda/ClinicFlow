import { Controller, Get, Post, Param, NotFoundException, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { QueueService } from './queues.service';
import { Queue } from 'src/entities/queue.entity';
import { VisitsService } from '../visits/visits.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';

@ApiTags('Queue')
@Controller('queue')
export class QueueController {
  constructor(
    private readonly queueService: QueueService,
    private readonly visitsService: VisitsService,
  ) {}

  @ApiOperation({ summary: 'Manually add a visit to the queue' })
  @ApiResponse({ status: 201, type: Queue })
  @UseGuards(JwtAuthGuard)
  @Post('add/:visitId')
  async addToQueue(@Param('visitId') visitId: string) {
    const visit = await this.visitsService.findOne(visitId);
    if (!visit) throw new NotFoundException('Visit not found');

    return this.queueService.addToQueue(visit);
  }

  @ApiOperation({ summary: 'Get full queue' })
  @ApiResponse({ status: 200, type: [Queue] })
  @Get()
  async getQueue(): Promise<Queue[]> {
    return this.queueService.getQueue();
  }

  @ApiOperation({ summary: 'Get next patient in the queue' })
  @ApiResponse({ status: 200, type: Queue })
  @Get('next')
  async getNext(): Promise<Queue | null> {
    return this.queueService.getNextPatient();
  }
}
