import type { Game } from '@/entities/games/model/types';
import { SteamHeaderImage } from '@/entities/games/ui/SteamHeaderImage';

type GameRatingPreviewProps = {
  game: Game;
};

export function GameRatingPreview({ game }: GameRatingPreviewProps) {
  return (
    <article className="border-border-inverse-500 flex w-full gap-4 rounded-xl border p-4">
      <div className="relative h-20 w-34 shrink-0 overflow-hidden rounded-md bg-neutral-200">
        {game.headerImage ? (
          <SteamHeaderImage src={game.headerImage} alt={game.name} sizes="136px" />
        ) : (
          <span className="text-text-primary-500 flex h-full items-center justify-center p-2 text-center text-xs">
            Нет обложки
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-text-primary line-clamp-2 text-base leading-tight font-semibold">
          {game.name}
        </h3>

        {game.shortDescription ? (
          <p className="text-text-primary-500 mt-2 line-clamp-3 text-sm leading-relaxed">
            {game.shortDescription}
          </p>
        ) : (
          <p className="text-text-primary-500 mt-2 text-sm">Краткое описание недоступно</p>
        )}
      </div>
    </article>
  );
}

export default GameRatingPreview;
