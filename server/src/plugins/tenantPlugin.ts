import type {
  Aggregate,
  MongooseQueryMiddleware,
  Query,
  Schema,
} from 'mongoose';

const QUERY_OPERATIONS: MongooseQueryMiddleware[] = [
  'find',
  'findOne',
  'findOneAndUpdate',
  'findOneAndDelete',
  'findOneAndReplace',
  'countDocuments',
  'distinct',
  'updateOne',
  'updateMany',
  'replaceOne',
  'deleteOne',
  'deleteMany',
];

export const tenantPlugin = (schema: Schema) => {
  schema.pre<Query<unknown, unknown>>(QUERY_OPERATIONS, function () {
    if (this.getOptions().skipTenant) {
      return;
    }

    if (!this.getFilter().organizationId) {
      throw new Error(`Tenant filter is missing in ${this.model.modelName}`);
    }
  });

  schema.pre<Aggregate<unknown>>('aggregate', function () {
    if (this.options.skipTenant) {
      return;
    }

    const [firstStage] = this.pipeline();

    if (
      !firstStage ||
      !('$match' in firstStage) ||
      !firstStage.$match.organizationId
    ) {
      throw new Error('Tenant $match must be the first aggregate stage');
    }
  });
};
