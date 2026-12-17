import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Collection, Db, Document, MongoClient } from 'mongodb';

@Injectable()
export class MongoService implements OnModuleInit, OnModuleDestroy {
  private readonly client = new MongoClient(
    process.env.MONGODB_URI ??
      'mongodb://localhost:27017/projects_db?replicaSet=rs0',
  );
  private database!: Db;

  async onModuleInit() {
    await this.client.connect();
    this.database = this.client.db();
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  collection<T extends Document>(name: string): Collection<T> {
    return this.database.collection<T>(name);
  }

  async ping() {
    await this.database.command({ ping: 1 });
  }
}
