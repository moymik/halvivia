import { FilmSearchByKeywordItem } from '@/features/addKinopoiskFilm/model/types';
import { Icon } from '@/shared/ui/icon';
import kinopoiskLogoUrl from '@/shared/assets/kinopoisk-logo.svg?url';
import Image from 'next/image';

export type FilmPreviewProps = {
  film: FilmSearchByKeywordItem;
  onAdd: (filmId: number) => void;
  isPending: boolean;
};

export function FilmPreview({ film, onAdd, isPending }: FilmPreviewProps) {
  return (
    <div className="hover:bg-primary-200 text-text-primary flex h-19 items-center gap-3">
      {/* Poster */}
      <img
        src={film.posterUrlPreview}
        alt={'Постер' + film.nameRu}
        className="h-19 w-12 object-cover"
      />

      {/* Info */}
      <div className="flex flex-1 flex-col">
        <h3 className="font-body lg:font-heading line-clamp-1 text-sm font-bold lg:text-xl lg:font-semibold">
          {film.nameRu}
        </h3>

        {/* Secondary title */}
        {(film.nameEn || film.nameOriginal) && (
          <p className="text-text-primary-500 line-clamp-1 text-xs lg:text-base">
            {film.nameEn || film.nameOriginal}
          </p>
        )}
        {/* Rating */}

        {film.rating !== 'null' && film.rating && (
          <span className="flex flex-row items-center gap-1 text-xs lg:text-base">
            <Image
              src={kinopoiskLogoUrl}
              alt="Кинопоиск"
              width={12}
              height={12}
              className="inline h-3 w-3 shrink-0 object-contain"
            />

            {film.rating}
          </span>
        )}
      </div>

      {/* Action */}
      <button disabled={isPending} type={'button'} onClick={() => onAdd(film.filmId)}>
        <Icon name={'AddIcon'} className={'text-primary'}></Icon>
      </button>
    </div>
  );
}

export default FilmPreview;
