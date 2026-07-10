import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environment/environment';
const url = environment.apiUrl
@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient) {}

  getData() {
    return this.http.get(`${url}/api/test`);
  }
}

// import { HttpClient } from '@angular/common/http';
// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root'
// })
// export class ApiService {

//   private api = 'http://localhost:3000/api/test';

//   constructor(private http: HttpClient) {}

//   getData() {
//     return this.http.get(this.api);
//   }
// }