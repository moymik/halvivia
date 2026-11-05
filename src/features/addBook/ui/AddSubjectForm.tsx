'use client';

import type { ReactNode } from 'react';
import { AddedSubjectRating } from '@/entities/rating/ui/AddedSubjectRating';
import { useCurrentUserStore } from '@/entities/user/model/currentUserStore';
import type { SubjectType } from '@/shared/model/subject/types';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared';

type IdentifiableSubject = {
  id: string;
};

type AddSubjectFormProps<TSubject extends IdentifiableSubject> = {
  addedSubject: TSubject | null;
  subjectType: SubjectType;
  onAddAnother: () => void;
  children: ReactNode;
  renderSuccess: (subject: TSubject) => ReactNode;
  renderRatingPreview: (subject: TSubject) => ReactNode;
  addedClassName: string;
  addAnotherButtonClassName?: string;
};

export function AddSubjectForm<TSubject extends IdentifiableSubject>({
  addedSubject,
  subjectType,
  onAddAnother,
  children,
  renderSuccess,
  renderRatingPreview,
  addedClassName,
  addAnotherButtonClassName = 'w-full',
}: AddSubjectFormProps<TSubject>) {
  const userId = useCurrentUserStore((state) => state.currentUser?.id);

  if (!addedSubject) {
    return children;
  }

  return (
    <div className={cn(addedClassName, 'text-text-primary')}>
      {renderSuccess(addedSubject)}

      {userId && (
        <AddedSubjectRating userId={userId} subject={{ type: subjectType, id: addedSubject.id }}>
          {renderRatingPreview(addedSubject)}
        </AddedSubjectRating>
      )}

      <Button
        type="button"
        variant="primaryOnLight"
        className={addAnotherButtonClassName}
        onClick={onAddAnother}
      >
        Добавить ещё
      </Button>
    </div>
  );
}

export default AddSubjectForm;
