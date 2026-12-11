import { IsInt, IsUUID, Matches, Max, Min } from 'class-validator';

export const TIME_OF_DAY_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateProviderScheduleDto {
  @IsUUID()
  public providerId: string;

  // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  @IsInt()
  @Min(0)
  @Max(6)
  public dayOfWeek: number;

  @Matches(TIME_OF_DAY_PATTERN, { message: 'startTime harus berformat HH:mm' })
  public startTime: string;

  @Matches(TIME_OF_DAY_PATTERN, { message: 'endTime harus berformat HH:mm' })
  public endTime: string;
}
