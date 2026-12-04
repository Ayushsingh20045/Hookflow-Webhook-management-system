import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Organization } from './entities/organization.entity.js';
import { OrganizationMember, OrganizationRole } from './entities/organization-member.entity.js';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class OrganizationsService {
    constructor(
        private readonly datasource:DataSource,
        private readonly usersService:UsersService,
        
    ){}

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
  
     // Add member method

     async addMember(
        organizationId:number,
        actorId:number,
        email:string,
     ){
       const memberRepository =
         this.datasource.getRepository(OrganizationMember);

       // 1. Check whether the requesting user belongs to this organization

       const actor = await memberRepository.findOne({
         where: { organizationId, userId: actorId },
       });

       if (!actor) {
         throw new NotFoundException('Organization not found');
       }

       // 2. Only OWNER and ADMIN can add members

       if (
         actor.role !== OrganizationRole.OWNER &&
         actor.role !== OrganizationRole.ADMIN
       ) {
         throw new ForbiddenException(
           'You do not have permission to add members',
         );
       }
       // 3. Find the user who needs to be added
       const user = await this.usersService.findByEmail(
         email.trim().toLocaleLowerCase(),
       );
       if (!user) {
         throw new NotFoundException('User not found');
       }

       // 4. Prevent duplicate membership

       const existingUser = await memberRepository.findOne({
         where: {
           organizationId,
           userId: user.id,
         },
       });
       if (existingUser) {
         throw new ConflictException(
           'User is already a member of this organization',
         );
       }
       // 5. Create membership with MEMBER role
       try {
        const newMember = memberRepository.create({
            organizationId,
            userId:user.id,
            role:OrganizationRole.MEMBER,
        })
        const savedMember = await memberRepository.save(newMember);

            return {
              id: savedMember.id,
              userId: user.id,
              name: user.name,
              email: user.email,
              role: savedMember.role,
              createdAt: savedMember.createdAt,
            };


       } catch (error) {
         // Database unique constraint handles concurrent duplicate requests
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw new ConflictException(
        'User is already a member of this organization',
      );
       }
       throw error;
     }
}

}