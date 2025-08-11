import { TestBed } from '@angular/core/testing';

import { GlobalFavService } from './global-fav.service';

describe('GlobalFavService', () => {
  let service: GlobalFavService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GlobalFavService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
