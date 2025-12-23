export interface ProgressPhoto {
  id: string;
  date: string;
  imageUri: string;
  weight?: number;
  bodyfat?: number;
  notes?: string;
  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
    arms?: number;
    thighs?: number;
  };
}

export interface ProgressPhotoComparison {
  before: ProgressPhoto;
  after: ProgressPhoto;
  daysBetween: number;
  weightDifference?: number;
  bodyfatDifference?: number;
}
