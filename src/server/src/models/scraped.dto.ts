import { modelOptions, prop } from '@typegoose/typegoose';

@modelOptions({ options: { customName: 'User' } })
export class ScrapedUserDto {
  @prop({ index: true, unique: true })
  username: string;

  @prop()
  lastScraped: Date;

  /** 'manual' = added by the user, otherwise the username whose post mentioned this account */
  @prop()
  source: string;
}

@modelOptions({ options: { customName: 'Hashtag' } })
export class ScrapedHashtagDto {
  @prop({ index: true, unique: true })
  hashtag: string;

  @prop()
  lastScraped: Date;
}

@modelOptions({ options: { customName: 'Location' } })
export class ScrapedLocationDto {
  @prop({ index: true, unique: true })
  locationId: string;

  @prop()
  lastScraped: Date;
}
