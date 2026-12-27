import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  type BoardResponse,
  type CreateGameResponse,
  type PlayerResponse,
} from '../models/game-board';
import { environment } from '@env';
import { Observable } from 'rxjs';

@Service()
export class GameHttp {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/rooms`;

  createGame(): Observable<CreateGameResponse> {
    return this.http.post<CreateGameResponse>(this.apiUrl, null);
  }

  getGameBoard(roomCode: string): Observable<BoardResponse> {
    return this.http.get<BoardResponse>(`${this.apiUrl}/${roomCode}/board`);
  }

  assignPlayer(roomCode: string): Observable<PlayerResponse> {
    return this.http.post<PlayerResponse>(`${this.apiUrl}/${roomCode}/join`, null);
  }
}
