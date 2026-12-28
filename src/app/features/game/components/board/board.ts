import { Component, computed, input, output, signal } from '@angular/core';
import { type BoardResponse, type Square, type Color } from '../../models/game-board';
import { PieceIcon } from '../../pipes/piece-icon';

@Component({
  imports: [PieceIcon],
  selector: 'app-board',
  styleUrl: './board.scss',
  templateUrl: './board.html',
})
export class Board {
  board = input.required<BoardResponse>();
  playerColor = input.required<Color>();
  protected isFlipped = computed(() => this.playerColor() === 'BLACK');

  squares = computed<Square[]>(() => {
    const { rows, columns, pieces } = this.board();
    const result: Square[] = [];

    for (let i = 0; i < rows; i++) {
      const r = this.isFlipped() ? rows - 1 - i : i;
      for (let j = 0; j < columns; j++) {
        const c = this.isFlipped() ? rows - 1 - j : j;
        const piece = pieces.find((p) => p.row === r && p.column === c);

        result.push({
          id: `${r}-${c}`,
          row: r,
          column: c,
          color: (r + c) % 2 !== 0 ? 'BLACK' : 'WHITE',
          piece: piece,
        });
      }
    }
    return result;
  });

  selectedSquare = signal<Square | null>(null);
  move = output<{ from: Square; to: Square }>();

  selectSquare(target: Square) {
    const current = this.selectedSquare();

    if (!current) {
      if (target.piece) {
        this.selectedSquare.set(target);
      }
      return;
    }

    if (current.id === target.id) {
      this.selectedSquare.set(null);
      return;
    }

    this.move.emit({ from: current, to: target });
    this.selectedSquare.set(null);
  }

  getFileLabel(column: number): string {
    return String.fromCharCode(97 + column);
  }
}
