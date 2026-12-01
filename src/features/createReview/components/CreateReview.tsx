import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import TagButton from '../../../components/share/TagButton';
import Spinner from '../../../components/share/Spinner';
import ImageUploadPreview from '../../../components/share/ImageUploadPreview';
import { useCreateReview } from '../hooks/mutations';
import { useTagLists } from '../hooks';
import StarRating from './StarRating';
import { toast } from 'react-toastify';
import { prepareUploadImage } from '../../../utils/prepareUploadImage';

const CreateReview = () => {
  const { id } = useParams();
  const nextImageId = useRef(0);
  const ratingGroupRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isImageProcessing, setIsImageProcessing] = useState(false);
  const [formData, setFormData] = useState({
    rating: 0,
    content: '',
    images: [] as { id: number; file: File }[],
    tagIds: [] as number[],
  });

  const { data: tags, isLoading: isTagLoading } = useTagLists();
  const createReviewMutation = useCreateReview(Number(id));
  const isFormBusy = isImageProcessing || createReviewMutation.isPending;
  const needsRating = formData.rating < 1 || formData.rating > 5;
  const needsContent = formData.content.trim().length === 0;
  const showRatingError = hasSubmitted && needsRating;
  const showContentError = hasSubmitted && needsContent;
  const submitStatus = isAxiosError(createReviewMutation.error)
    ? createReviewMutation.error.response?.status
    : undefined;

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = e.currentTarget.value;
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleSelectedTags = (tagId: number) => {
    setFormData((prev) => {
      const isTagSelected = prev.tagIds.includes(tagId);

      const newTagIds = isTagSelected
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId];

      return {
        ...prev,
        tagIds: newTagIds,
      };
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (isFormBusy || !input.files?.length) return;
    const files = Array.from(input.files);
    input.value = '';

    setIsImageProcessing(true);
    try {
      const processedFiles = await Promise.all(
        files.map((file) =>
          prepareUploadImage(file, { continueOnError: true }),
        ),
      );
      const images = processedFiles.map((file) => ({
        id: nextImageId.current++,
        file,
      }));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...images],
      }));
    } catch (err) {
      console.error('이미지 처리 중 오류:', err);
      toast.error('이미지 처리 중 문제가 발생했습니다.');
    } finally {
      setIsImageProcessing(false);
    }
  };

  const handleRemoveImage = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((image) => image.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormBusy) return;

    setHasSubmitted(true);
    if (needsRating || needsContent) {
      if (createReviewMutation.isError) createReviewMutation.reset();
      if (needsRating) ratingGroupRef.current?.focus();
      else contentRef.current?.focus();
      return;
    }

    const submitData = new FormData();
    submitData.append(
      'review',
      new Blob(
        [
          JSON.stringify({
            rating: formData.rating,
            content: formData.content,
            tagIds: formData.tagIds,
          }),
        ],
        { type: 'application/json' },
      ),
    );

    formData.images.forEach(({ file }) => {
      submitData.append('images', file);
    });

    createReviewMutation.mutate(submitData);
  };

  if (isTagLoading) {
    return <Spinner />;
  }

  return (
    <div className="bg-[#F9FAFB] px-[2%] pt-2 lg:px-[10%] lg:pt-8">
      <div className="flex h-fit flex-col rounded-2xl border border-[#EEEFF1] bg-white py-2 text-[#2C3037] lg:py-6">
        <form onSubmit={handleSubmit} className="py-2 lg:py-6">
          <div className="space-y-2 px-8 py-5 lg:px-10">
            <div className="flex items-center gap-1">
              <h1 id="review-rating-label" className="text-lg font-bold">
                방문하신 장소의 별점을 남겨주세요
              </h1>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2.5"
              />
            </div>
            <div
              ref={ratingGroupRef}
              role="group"
              tabIndex={-1}
              aria-labelledby="review-rating-label"
              aria-describedby={
                showRatingError ? 'review-rating-error' : undefined
              }
            >
              <StarRating
                value={formData.rating}
                onChange={(newRating) =>
                  setFormData((prev) => ({ ...prev, rating: newRating }))
                }
              />
            </div>
            {showRatingError && (
              <p
                id="review-rating-error"
                role="alert"
                className="text-sm text-red-700"
              >
                별점을 선택해주세요.
              </p>
            )}
          </div>
          <div className="space-y-2 p-8 lg:p-10">
            <h4 className="text-lg font-bold">어울리는 태그를 골라주세요!</h4>
            <div className="custom-scroll max-h-28 space-y-2 overflow-auto rounded-md border border-gray-100 p-3 lg:space-x-3">
              {tags?.data.map((tag) => {
                const isSelected = formData.tagIds.includes(tag.tagId);
                return (
                  <TagButton
                    key={tag.tagId}
                    size="large"
                    onClick={() => handleSelectedTags(tag.tagId)}
                    pressed={isSelected}
                    className={isSelected ? 'opacity-100' : 'opacity-60'}
                  >
                    {tag.tagName}
                  </TagButton>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col gap-2 px-8 py-5 lg:px-10">
            <div className="flex items-center">
              <label htmlFor="review" className="text-lg font-bold">
                리뷰를 작성해주세요.
              </label>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2.5"
              />
            </div>

            <textarea
              ref={contentRef}
              name="review"
              id="review"
              aria-required="true"
              aria-invalid={showContentError}
              aria-describedby={
                showContentError ? 'review-content-error' : undefined
              }
              placeholder="방문한 장소의 리뷰를 남겨주세요!"
              className="custom-scroll h-40 rounded-md bg-[#F3F3F5] p-3 text-sm"
              onChange={handleContentChange}
            />
            {showContentError && (
              <p
                id="review-content-error"
                role="alert"
                className="text-sm text-red-700"
              >
                리뷰 내용을 입력해주세요.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 px-8 py-5 lg:px-10">
            <input
              id="imageUpload"
              name="image"
              type="file"
              accept="image/*"
              multiple
              disabled={isFormBusy}
              onChange={handleImageChange}
              className="hidden"
            />
            <label
              htmlFor="imageUpload"
              className="flex h-40 w-40 cursor-pointer items-center justify-center rounded-2xl border-3 border-dashed text-sm text-gray-500 transition-colors duration-150 hover:bg-gray-100"
            >
              <div className="flex flex-col items-center gap-1">
                <img
                  src="/asset/create-review/camera.svg"
                  alt="카메라 아이콘"
                  className="mx-auto mb-1 h-8"
                />
                <p>사진을 추가해보세요.</p>
                <span role="status">
                  {isImageProcessing
                    ? '사진 처리 중…'
                    : `사진 ${formData.images.length}`}
                </span>
              </div>
            </label>

            <div className="flex flex-wrap gap-2">
              {formData.images.map(({ id, file }, index) => (
                <div key={id} className="relative">
                  <ImageUploadPreview file={file} alt={`preview-${index}`} />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(id)}
                    disabled={createReviewMutation.isPending}
                    className="absolute top-1 right-1 cursor-pointer rounded-full bg-black/50 px-1 text-xs text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 px-8 py-5 lg:px-10">
            {createReviewMutation.isError && (
              <p role="alert" className="text-sm text-red-700">
                {submitStatus === 400 || submitStatus === 422
                  ? '리뷰 내용을 확인한 뒤 다시 등록해주세요.'
                  : '리뷰를 등록하지 못했어요. 잠시 후 다시 시도해주세요.'}
              </p>
            )}
            <button
              type="submit"
              disabled={isFormBusy}
              className="text-md rounded-2xl bg-[#8BE34A] px-5 py-3 font-bold text-white disabled:opacity-60"
            >
              {createReviewMutation.isPending ? '등록 중...' : '등록하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReview;
