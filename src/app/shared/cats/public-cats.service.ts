import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CatPhotoSource } from './cat-photo';
import {
  ActivityLevel,
  AgeGroup,
  CatCharacteristic,
  CatGender,
  CatsSort,
  Compatibility,
  CompatibleWith,
} from './cat.models';

export interface PublicCat {
  id: string;
  slug: string;
  name: string;
  gender: CatGender;
  ageLabel: string;
  ageGroup: AgeGroup;
  isUrgent: boolean;
  hasJointAdoption: boolean;
  compatibleWithCats: Compatibility;
  compatibleWithDogs: Compatibility;
  compatibleWithChildren: Compatibility;
  characteristics: CatCharacteristic[];
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  coverImageBase: string | null;
  coverImageWidth: number | null;
  coverImageHeight: number | null;
}

export type PublicCatImage = CatPhotoSource;

export type PublicPairedCat = Pick<
  PublicCat,
  | 'slug'
  | 'name'
  | 'gender'
  | 'coverImageUrl'
  | 'coverImageBase'
  | 'coverImageWidth'
  | 'coverImageHeight'
>;

export interface PublicCatDetail extends Pick<
  PublicCat,
  | 'slug'
  | 'name'
  | 'gender'
  | 'ageLabel'
  | 'isUrgent'
  | 'compatibleWithCats'
  | 'compatibleWithDogs'
  | 'compatibleWithChildren'
  | 'characteristics'
> {
  story: string;
  specialNeeds: string | null;
  healthStatus: string;
  vaccinated: boolean;
  sterilized: boolean;
  images: PublicCatImage[];
  adoptionCost: number;
  pairedCat: PublicPairedCat | null;
}

export interface PublicCatsPage {
  items: PublicCat[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PublicCatsFilters {
  gender: CatGender[];
  ageGroup: AgeGroup[];
  compatible: CompatibleWith[];
  traits: string[];
  urgent: boolean;
  joint: boolean;
  search: string;
}

interface PublicCatsQuery extends PublicCatsFilters {
  page: number;
  pageSize: number;
  sort: CatsSort;
}

export interface PublicCharacteristic {
  code: string;
  label: string;
}

export interface CatRecommendationsRequest {
  age?: AgeGroup;
  gender?: CatGender;
  needsCats?: true;
  needsDogs?: true;
  needsChildren?: true;
  characteristics?: string[];
  activityLevel?: ActivityLevel;
}

export interface CatRecommendation {
  cat: PublicCat;
  pairedCat: PublicPairedCat | null;
  score: number;
  reasons: {
    code: string;
    characteristics?: string[];
    with?: CompatibleWith[];
  }[];
}

interface CatRecommendations {
  items: CatRecommendation[];
}

@Injectable({ providedIn: 'root' })
export class PublicCatsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/cats`;

  getCats(query: PublicCatsQuery): Observable<PublicCatsPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      const param = Array.isArray(value) ? value.join(',') : value;
      if (param !== '' && param !== false) {
        params = params.set(key, param);
      }
    }
    return this.http.get<PublicCatsPage>(this.url, { params });
  }

  getCharacteristics(): Observable<PublicCharacteristic[]> {
    return this.http.get<PublicCharacteristic[]>(`${this.url}/characteristics`);
  }

  getRecommendations(body: CatRecommendationsRequest): Observable<CatRecommendations> {
    return this.http.post<CatRecommendations>(`${this.url}/recommendations`, body);
  }

  getFeaturedCats(): Observable<PublicCat[]> {
    return this.http.get<PublicCat[]>(`${this.url}/featured`);
  }

  getCat(slug: string): Observable<PublicCatDetail> {
    return this.http.get<PublicCatDetail>(`${this.url}/${encodeURIComponent(slug)}`, {
      transferCache: false,
    });
  }
}
