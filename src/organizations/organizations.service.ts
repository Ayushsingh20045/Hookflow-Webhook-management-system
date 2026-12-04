import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Organization } from './entities/organization.entity.js';
import { OrganizationMember, OrganizationRole } from './entities/organization-member.entity.js';
import { randomUUID } from 'crypto';

@Injectable()
export class OrganizationsService {
    constructor(private readonly datasource:DataSource){}

    async create(name:string,userId:number){
        return this.datasource.transaction(async(manager)=>{
            const organizationRepository = manager.getRepository(Organization);

            const memberRepository = manager.getRepository(OrganizationMember);

            const slug = `${name
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '')}-${randomUUID().slice(0, 8)}`;
             // Create and save organization
              const organization = organizationRepository.create({
              name:name.trim(),
              slug,
              });

              const savedOrganization = await organizationRepository.save(organization);

              //membership transaction here
              const membership = memberRepository.create({
                organizationId:savedOrganization.id,
                role:OrganizationRole.OWNER,
                userId

              });

              await memberRepository.save(membership)
              return savedOrganization;
        });
    }

     // Find all organizations of an authenticated user
     async findAllByUser(userId:number){
        return this.datasource.getRepository(OrganizationMember)
        .find({
            where:{userId},
            relations:{
                organization:true
            },
            select:{
                userId:true,
                id:true,
                role:true,
                createdAt:true,
                organization:{
                    id:true,
                    name:true,
                    slug:true,
                    createdAt:true
                }
            }
        })
     }

     //check user belongs to specific organization or not by userId

     async findOneByUser(organizationId:number,userId:number){
        const membership = await this.datasource.getRepository(OrganizationMember)
        .findOne({
            where:{organizationId,userId},
            relations:{organization:true}
        });

  if (!membership) {
    throw new NotFoundException('Organization not found');
  }

  return{
    ...membership.organization,
    role:membership.role
  }

     }

}

