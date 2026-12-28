import { Component, effect, inject, signal } from '@angular/core';
import { GameHttp } from '../services/game-http';
import { type BoardResponse, type Square, type Color } from '../models/game-board';
import { Board } from '../components/board/board';
import { GameSocket } from '../services/game-socket';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [Board],
  selector: 'app-game',
  styleUrl: './game.scss',
  templateUrl: './game.html',
})
export class Game {
  private gameHttp = inject(GameHttp);
  private gameSocket = inject(GameSocket);
  private playerId: string | null = null;
  protected playerColor: Color = 'WHITE';
  protected roomCode = signal<string>('');
  protected board = signal<BoardResponse>({
    rows: 8,
    columns: 8,
    pieces: [],
  });

  constructor() {
    effect(() => {
      const updatePieces = this.gameSocket.pieces();
      if (updatePieces.length > 0) {
        this.board.update((current) => ({
          ...current,
          pieces: updatePieces,
        }));
      }
    });
  }

  async startGame() {
    const roomCode = await this.createGame();
    await this.enterRoom(roomCode);
  }

  async joinGame(roomCode: string) {
    await this.enterRoom(roomCode);
  }

  private async enterRoom(roomCode: string) {
    this.roomCode.set(roomCode);

    await this.assignPlayer(roomCode);

    const board = await this.getBoard(roomCode);
    this.board.set(board);

    this.gameSocket.connect(roomCode);
  }

  async createGame(): Promise<string> {
    const response = await firstValueFrom(this.gameHttp.createGame());
    return response.roomCode;
  }

  async getBoard(roomCode: string): Promise<BoardResponse> {
    const response = await firstValueFrom(this.gameHttp.getGameBoard(roomCode));
    this.board.set(response);
    return response;
  }

  async assignPlayer(roomCode: string) {
    const response = await firstValueFrom(this.gameHttp.assignPlayer(roomCode));
    this.playerId = response.playerId;
    this.playerColor = response.playerColor;
  }

  onMovePiece(event: { from: Square; to: Square }) {
    if (this.playerId === null) {
      return;
    }

    this.gameSocket.sendMove(this.roomCode(), {
      playerId: this.playerId,
      fromRow: event.from.row,
      fromColumn: event.from.column,
      toRow: event.to.row,
      toColumn: event.to.column,
    });
  }
}
