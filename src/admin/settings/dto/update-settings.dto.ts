import { IsNumber, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsNumber()
  @Min(0)
  insta_subs: number;

  @IsNumber()
  @Min(0)
  tg_subs: number;

  @IsNumber()
  @Min(0)
  tik_tok_subs: number;
}
