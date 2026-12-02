import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';

 
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Create user with proper authentication and hash password.
  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }) {
  const user = this.userRepository.create(data);

  return this.userRepository.save(user);
  }

  //FindAll users
  async findAll() {
    return this.userRepository.find();
  }
  
  //Find user by id
  async findById(id: number) {
    return this.userRepository.findOne({
      where: { id },
    });
  }

  //Find user by email
  async findByEmail(email: string) {
    return this.userRepository.findOne({
      where: { email },
    });
  }

  // Update user details
  async updateUser(id: number, data: Partial<User>) {
    await this.userRepository.update(id, data);
    return this.findById(id);
  }

  // Delete user
  async deleteUser(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    await this.userRepository.delete(id);
    return {
      status: 'Success',
      message: 'User deleted successfully',
      code: '200',
      user: user,
    };
  }
}
                                                                                                                                                                                                                                                                                   