'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Game } from '@/entities/games/model/types';
import {
  addGameAction,
  addGameByUrlAction,
  getGameSearchPreviewAction,
  searchGamesAction,
} from '@/features/addGame/api/actions';
import type { SteamGameSearchHit } from '@/features/addGame/model/types';
import { ROUTES } from '@/shared/config';
import { Button } from '@/shared/ui/Button';
import Input from '@/shared/ui/Input/Input';
import { useAuthModalStore } from '@/features/auth/model/AuthModalStore';
import { AddSubjectForm } from '@/features/addBook/ui/AddSubjectForm';
import GameRatingPreview from './GameRatingPreview';
import { GameSearchResultItem } from './GameSearchResultItem';

const searchErrors = {
  UNAUTHORIZED: 'Добавлять игры могут только участники.',
  QUERY_TOO_SHORT: 'Введите хотя бы 2 символа.',
  QUERY_TOO_LONG: 'Слишком длинный запрос.',
  RATE_LIMITED: 'Слишком много запросов. Попробуйте чуть позже.',
  SEARCH_FAILED: 'Не удалось выполнить поиск в Steam.',
} as const;

const addErrors = {
  UNAUTHORIZED: 'Добавлять игры могут только участники.',
  INVALID_URL: 'Нужна ссылка на страницу игры: store.steampowered.com/app/…',
  NOT_A_GAME: 'Это не игра. DLC, саундтреки и демо не добавляем.',
  GAME_NOT_FOUND: 'Steam не нашёл такую игру.',
  RATE_LIMITED: 'Слишком много запросов. Попробуйте чуть позже.',
  ADD_FAILED: 'Не удалось сохранить игру.',
} as const;

export function AddGameForm() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SteamGameSearchHit[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);
  const [steamUrl, setSteamUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addedGame, setAddedGame] = useState<Game | null>(null);
  const searchRequestId = useRef(0);
  const previewRequestId = useRef(0);
  const [previewAppId, setPreviewAppId] = useState<number | null>(null);

  const resetMessages = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const searchGames = useCallback(
    async (query: string, requestId: number) => {
      resetMessages();
      setIsSearching(true);

      try {
        const result = await searchGamesAction(query);

        if (requestId !== searchRequestId.current) {
          return;
        }

        if (!result.success) {
          if (result.error === 'UNAUTHORIZED') {
            useAuthModalStore.getState().openModal();
            return;
          }

          setResults([]);
          setErrorMessage(searchErrors[result.error]);
          return;
        }

        setResults(result.games);

        if (result.games.length === 0) {
          setErrorMessage('Ничего не найдено.');
        }
      } finally {
        if (requestId === searchRequestId.current) {
          setIsSearching(false);
        }
      }
    },
    [resetMessages],
  );

  function handleQueryChange(value: string) {
    searchRequestId.current += 1;
    previewRequestId.current += 1;
    resetMessages();
    setQuery(value);
    setSelectedAppId(null);
    setPreviewAppId(null);

    if (value.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
    }
  }

  useEffect(() => {
    const normalizedQuery = query.trim();
    const requestId = searchRequestId.current + 1;
    searchRequestId.current = requestId;

    if (normalizedQuery.length < 2) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void searchGames(normalizedQuery, requestId);
    }, 450);

    return () => window.clearTimeout(timeout);
  }, [query, searchGames]);

  async function handleSelectGame(game: SteamGameSearchHit) {
    const requestId = previewRequestId.current + 1;
    previewRequestId.current = requestId;
    resetMessages();
    setSelectedAppId(game.steamAppId);
    setPreviewAppId(game.steamAppId);

    const result = await getGameSearchPreviewAction(game.steamAppId);

    if (requestId !== previewRequestId.current) {
      return;
    }

    setPreviewAppId(null);

    if (!result.success) {
      if (result.error === 'UNAUTHORIZED') {
        useAuthModalStore.getState().openModal();
      }

      return;
    }

    if (!result.preview) {
      return;
    }

    setResults((currentResults) =>
      currentResults.map((currentGame) =>
        currentGame.steamAppId === result.preview?.steamAppId
          ? {
              ...currentGame,
              headerImage: result.preview.headerImage ?? currentGame.headerImage,
              shortDescription: result.preview.shortDescription,
            }
          : currentGame,
      ),
    );
  }

  async function handleAddSelected() {
    if (selectedAppId == null) return;

    resetMessages();
    setIsAdding(true);

    try {
      const result = await addGameAction(selectedAppId);
      applyAddResult(result);
    } finally {
      setIsAdding(false);
    }
  }

  async function handleAddByUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetMessages();
    setIsAdding(true);

    try {
      const result = await addGameByUrlAction(steamUrl);
      applyAddResult(result);
    } finally {
      setIsAdding(false);
    }
  }

  function applyAddResult(result: Awaited<ReturnType<typeof addGameAction>>) {
    if (result.success && result.created) {
      setAddedGame(result.game);
      return;
    }

    if (result.success) {
      router.push(`${ROUTES.GAME_PAGE}${result.gameId}`);
      return;
    }

    if (result.error === 'UNAUTHORIZED') {
      useAuthModalStore.getState().openModal();
      return;
    }

    setErrorMessage(addErrors[result.error]);
  }

  function handleAddAnother() {
    setAddedGame(null);
    setQuery('');
    setResults([]);
    setSelectedAppId(null);
    setPreviewAppId(null);
    setSteamUrl('');
    resetMessages();
  }

  return (
    <AddSubjectForm
      addedSubject={addedGame}
      subjectType="game"
      onAddAnother={handleAddAnother}
      addedClassName="text-text-primary flex w-full flex-col items-center gap-8"
      renderSuccess={(game) => (
        <p className="text-center text-base font-medium">Игра добавлена: {game.name}</p>
      )}
      renderRatingPreview={(game) => <GameRatingPreview game={game} />}
    >
      <div className="text-text-primary flex w-full flex-col gap-4">
        <Input
          searchIcon={'textEmpty'}
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          aria-label="Поиск игры в Steam"
          placeholder="Название игры"
          className="h-10 rounded-lg pr-8 text-sm"
          disabled={isAdding}
        />

        {results.length > 0 && (
          <ul className="max-h-64 overflow-y-auto">
            {results.map((game) => {
              return (
                <li key={game.steamAppId}>
                  <GameSearchResultItem
                    game={game}
                    isSelected={game.steamAppId === selectedAppId}
                    isPreviewLoading={game.steamAppId === previewAppId}
                    onSelect={(selectedGame) => void handleSelectGame(selectedGame)}
                  />
                </li>
              );
            })}
          </ul>
        )}

        <Button
          disabled={selectedAppId == null || isAdding || isSearching}
          type="button"
          variant="primaryOnLight"
          className="w-full"
          onClick={() => void handleAddSelected()}
        >
          {isAdding ? 'Добавление...' : 'Добавить из поиска'}
        </Button>

        <form className="flex flex-col gap-3" onSubmit={(event) => void handleAddByUrl(event)}>
          <Input
            value={steamUrl}
            onChange={(event) => {
              resetMessages();
              setSteamUrl(event.target.value);
            }}
            aria-label="Ссылка на игру в Steam"
            placeholder="https://store.steampowered.com/app/…"
            className="h-10 rounded-lg text-sm"
            disabled={isAdding}
          />
          <Button
            disabled={!steamUrl.trim() || isAdding}
            type="submit"
            variant="outlineBlue"
            className="w-full"
          >
            Добавить по ссылке
          </Button>
        </form>

        {isSearching && <p className="text-text-primary-500 text-sm">Ищем в Steam...</p>}
        {errorMessage && <p className="text-error text-sm">{errorMessage}</p>}
      </div>
    </AddSubjectForm>
  );
}

export default AddGameForm;
