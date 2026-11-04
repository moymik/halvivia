import type { SteamGameSearchHit } from '@/features/addGame/model/types';
import { AddIcon } from '@/shared/ui/icons';
import Image from 'next/image';

type GameSearchResultItemProps = {
  game: SteamGameSearchHit;
  isSelected: boolean;
  isPreviewLoading: boolean;
  onSelect: (game: SteamGameSearchHit) => void;
};

export function GameSearchResultItem({
  game,
  isSelected,
  isPreviewLoading,
  onSelect,
}: GameSearchResultItemProps) {
  console.log(game);
  return (
    <button
      type="button"
      onClick={() => onSelect(game)}
      className={`border-border-inverse-200 text-text-primary grid w-full grid-cols-[96px_minmax(0,1fr)_24px] gap-3 border-b py-3 text-left transition-colors last:border-b-0 ${
        isSelected ? 'bg-primary-300' : 'hover:bg-primary-200'
      }`}
    >
      <span className="relative h-14 w-24 overflow-hidden rounded bg-neutral-200">
        {game.headerImage ? (
          <Image
            src={game.headerImage}
            alt={`Обложка ${game.name}`}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center px-1 text-center text-[9px]">
            Нет обложки
          </span>
        )}
      </span>

      <span className="min-w-0">
        <span className="line-clamp-1 text-base leading-tight font-bold">{game.name}</span>
        <span className="text-text-primary-500 mt-1 block text-sm">
          {game.releaseYear ?? 'Год выхода неизвестен'}
        </span>
        {isSelected && (
          <span className="text-text-primary-500 mt-1 line-clamp-2 block text-sm">
            {isPreviewLoading
              ? 'Загружаем описание...'
              : (game.shortDescription ?? 'Краткое описание пока недоступно')}
          </span>
        )}
      </span>

      <span className="text-primary flex w-3.5 items-center justify-center">
        <AddIcon className="h-4 w-4" />
      </span>
    </button>
  );
}
