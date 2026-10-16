'use client';

import { AddBookForm } from '@/features/addBook/ui/AddBookForm';
import { AddGameForm } from '@/features/addGame/ui/AddGameForm';
import KinopoiskForm from '@/features/addKinopoiskFilm/ui/KinopoiskForm';
import { useAddSubjectDialogStore } from '@/features/addSubject/model/addSubjectDialogStore';
import Dialog from '@/shared/ui/Dialog/Dialog';

const dialogConfig = {
  film: {
    title: 'Загрузи фильм',
    className: 'overflow-visible',
    content: <KinopoiskForm />,
  },
  book: {
    title: 'Добавить книгу',
    className: 'max-w-105 gap-5 px-5 py-10 md:px-8',
    content: <AddBookForm />,
  },
  game: {
    title: 'Добавить игру',
    className: 'max-w-105 gap-5 px-5 py-10 md:px-8',
    content: <AddGameForm />,
  },
};

export function AddSubjectDialogs() {
  const openedDialog = useAddSubjectDialogStore((state) => state.openedDialog);
  const closeDialog = useAddSubjectDialogStore((state) => state.closeDialog);

  if (!openedDialog) return null;

  const { title, className, content } = dialogConfig[openedDialog];

  return (
    <Dialog isOpen={true} title={title} className={className} onClose={closeDialog}>
      {content}
    </Dialog>
  );
}

export default AddSubjectDialogs;
