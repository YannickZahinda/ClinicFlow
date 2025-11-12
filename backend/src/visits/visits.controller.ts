import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  Param,
} from '@nestjs/common';
import { VisitsService } from './visits.service';
import { CreateVisitDto } from './dto/create-visit.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Visit } from 'src/entities/visits.entity';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from 'src/entities/user.entity';

@ApiTags('Visits')
@Controller('visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':patientId')
  @ApiOperation({ summary: 'Create a new visit for a patient' })
  @ApiResponse({ status: 201, type: Visit })
  async create(
    @Param('patientId') patientId: string,
    @Body() dto: CreateVisitDto,
    @CurrentUser() user: User,
  ) {
    return this.visitsService.createForPatient(patientId, dto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: 'Get all visits' })
  @ApiResponse({ status: 200, type: [Visit] })
  async findAll() {
    return this.visitsService.findAll();
  }
}
