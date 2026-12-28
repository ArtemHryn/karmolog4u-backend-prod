import { IsEmail, IsString, MinLength } from 'class-validator';

export class ResendEmailDto {
  @IsEmail()
  clientEmail: string;

  @IsString()
  @MinLength(1)
  order_id: string;
}
