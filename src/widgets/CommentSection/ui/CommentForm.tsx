'use client';

import NextImage from 'next/image';
import { upload } from '@imagekit/next';
import { useEffect, useRef, useState } from 'react';
import { createCommentAction } from '@/entities/comments/api/actions';
import { CreateCommentInput } from '@/entities/comments/model/types';
import { useCurrentUserStore } from '@/entities/user/model/currentUserStore';
import { getUploadAuth } from '@/features/imageKitUpload/api';
import { Button } from '@/shared/ui/Button';
import CrossIcon from '@/shared/ui/icons/CrossIcon';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover/Popover';
import Clip from '@/shared/assets/clip.svg';
import Smile from '@/shared/assets/smile.svg';
import UserAvatarMini from '@/entities/user/ui/UserAvatarMini';
import { CommentWithAuthor } from '@/widgets/CommentSection/model/types';
import { parseCommentFormError } from '@/widgets/CommentSection/ui/parseCommentFormError';

const EMOJIS = [
  '😀',
  '😁',
  '😂',
  '🥹',
  '😍',
  '🤔',
  '😎',
  '😭',
  '😡',
  '👍',
  '👎',
  '❤️',
  '🔥',
  '🎉',
  '👏',
  '🙏',
];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

type Props = Omit<CreateCommentInput, 'content' | 'imageUrl'> & {
  onCreated?: (comment: CommentWithAuthor) => void;
  currentAnswerTo: CommentWithAuthor | null;
  setCurrentAnswerTo: (currentAnswerTo: CommentWithAuthor | null) => void;
};

export function CommentForm({
  entityId,
  entityType,
  onCreated,
  currentAnswerTo,
  setCurrentAnswerTo,
}: Props) {
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const currentUser = useCurrentUserStore((state) => state.currentUser);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    const selectionStart = textarea?.selectionStart ?? content.length;
    const selectionEnd = textarea?.selectionEnd ?? content.length;
    const nextContent = `${content.slice(0, selectionStart)}${emoji}${content.slice(selectionEnd)}`;

    setContent(nextContent);
    setError(null);

    requestAnimationFrame(() => {
      textarea?.focus();
      const cursorPosition = selectionStart + emoji.length;
      textarea?.setSelectionRange(cursorPosition, cursorPosition);
    });
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Можно прикрепить только изображение');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Размер изображения не должен превышать 10 МБ');
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImage(file);
    setImagePreviewUrl(previewUrl);
    setError(null);
  };

  const removeImage = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setImage(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const uploadImage = async () => {
    if (!image) return null;

    const { signature, expire, token, publicKey } = await getUploadAuth();
    const result = await upload({
      file: image,
      fileName: image.name,
      signature,
      expire,
      token,
      publicKey,
      folder: '/comments',
    });

    if (!result.filePath) throw new Error('ImageKit did not return a file path');
    return result.filePath;
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();

    if (trimmed.length < 2 && !image) {
      setError('Введите хотя бы два символа или прикрепите изображение');
      return;
    }

    if (!currentUser) {
      setError('Войдите в аккаунт, чтобы оставить комментарий');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const imageUrl = await uploadImage();
      const res = await createCommentAction({
        content: trimmed,
        imageUrl,
        entityId,
        entityType,
        parentId: currentAnswerTo?.id,
      });

      if (!res.success) {
        setError(parseCommentFormError(res));
        return;
      }

      setContent('');
      removeImage();
      onCreated?.({
        ...res.data,
        author: {
          id: currentUser.id,
          name: currentUser.name,
          avatarUrl: currentUser.avatarUrl,
          role: currentUser.role,
        },
      });
    } catch (uploadError) {
      console.error('Failed to upload comment image', uploadError);
      setError('Не удалось загрузить изображение. Попробуйте ещё раз');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`mb-3 flex flex-col items-center gap-2 md:flex-row ${currentAnswerTo === null ? 'md:items-center' : 'md items-start'} md:gap-13`}
    >
      <UserAvatarMini className="hidden h-12 w-12 md:flex lg:h-16 lg:w-16" user={currentUser} />
      <div className="flex w-full flex-1 flex-col gap-4">
        {currentAnswerTo && (
          <div className="relative flex w-full flex-row items-center gap-4">
            <div className="bg-primary-080 border-primary relative min-h-3 w-full rounded-xl border-l-4 px-5 py-1">
              <h4 className="leading-5 font-medium">{currentAnswerTo.author.name}</h4>
              <span className="text-sm">{currentAnswerTo.content || 'Изображение'}</span>
            </div>
            <button className="right-1 w-3" type="button" onClick={() => setCurrentAnswerTo(null)}>
              <CrossIcon />
            </button>
          </div>
        )}
        {imagePreviewUrl && (
          <div className="relative w-fit">
            <NextImage
              src={imagePreviewUrl}
              alt="Предпросмотр прикреплённого изображения"
              width={240}
              height={160}
              unoptimized
              className="max-h-48 rounded-xl object-cover"
            />
            <button
              className="bg-bg-base absolute top-2 right-2 rounded-full p-1"
              type="button"
              aria-label="Удалить изображение"
              onClick={removeImage}
            >
              <CrossIcon />
            </button>
          </div>
        )}
        <div className="bg-bg-base-050 -mx-4 flex flex-row items-center gap-4 p-5 md:mx-0 md:rounded-[60px] md:px-6 md:py-3">
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" aria-label="Добавить эмодзи" className="shrink-0">
                <Smile />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              className="bg-bg-surface ring-border-default w-64 rounded-xl p-2"
            >
              <div className="grid grid-cols-8 gap-1" aria-label="Выберите эмодзи">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className="hover:bg-bg-base-050 rounded p-1 text-xl"
                    onClick={() => insertEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <div className="relative flex w-full flex-1 flex-col">
            <textarea
              ref={textareaRef}
              name="commentTextArea"
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setError(null);
              }}
              placeholder="Напиши что-нибудь..."
              className="md:text-s field-sizing-content resize-none text-xs leading-5 focus:border-none focus-visible:outline-none"
            />
            {error && <div className="text-error absolute -bottom-2.5 text-xs">{error}</div>}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={handleImageChange}
          />
          <button
            type="button"
            aria-label="Прикрепить изображение"
            className="shrink-0"
            onClick={() => fileInputRef.current?.click()}
          >
            <Clip />
          </button>
        </div>
      </div>
      <Button
        variant="primaryOnLight"
        onClick={() => void handleSubmit()}
        disabled={isSubmitting}
        className={`${content.length === 0 && !image ? 'hidden' : ''} w-[calc(100vw-32px)] md:flex md:w-47.5`}
      >
        {isSubmitting ? 'Отправка...' : 'Отправить'}
      </Button>
    </div>
  );
}
