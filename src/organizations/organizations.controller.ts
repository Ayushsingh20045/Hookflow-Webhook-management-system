import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { OrganizationsService } from './organizations.service.js';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import type{ Request } from 'express';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationService: OrganizationsService) {}

  //create organization
  @Post()
  async create(@Body() dto: CreateOrganizationDto, @Req() req: Request) {
    const userId = Number(req.user!.sub);
    const organization = await this.organizationService.create(
      dto.name,
      userId,
    );

    return {
      message: 'Organization created successfully',
      organization,
    };
  }

  //Retrive all organizations of authenticated user
  @Get()
  async findAll(@Req() req: Request) {
    const userId = Number(req.user!.sub);
    return this.organizationService.findAllByUser(userId);
  }
  //check user belongs to specific organization or not by userId
  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const userId = Number(req.user!.sub);
    return this.organizationService.findOneByUser(Number(id), userId);
  }
}
