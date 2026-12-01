import { isAxiosError } from 'axios';
import { useState, useEffect, useRef } from 'react';
import type {
  TagProps,
  CategoryProps,
  PlaceLookUpItemResponseProps,
} from '../../../types/type';
import { fetchCategories } from '../../explore/apis/filterApi';
import { fetchTagList } from '../../createReview/apis/tagApi';
import TagButton from '../../../components/share/TagButton';
import ImageUploadPreview from '../../../components/share/ImageUploadPreview';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { prepareUploadImage } from '../../../utils/prepareUploadImage';
import { postPlace } from '../api/postPlace';
import { usePlaceLookUp } from '../hooks/usePlaceLookUp';
import PlaceLookUpModal from './PlaceLookUpModal';
import { CreatePlaceUrl } from '../api/createPlaceUrl';

interface PlaceRegisterFormProps {
  setIsFormOpen: (value: boolean) => void;
}

const PlaceRegisterForm = ({ setIsFormOpen }: PlaceRegisterFormProps) => {
  const [searchParams] = useSearchParams();
  const initial = searchParams.get('keyword') ?? '';
  const [categories, setCategories] = useState<CategoryProps[]>([]);
  const [tags, setTags] = useState<TagProps[]>([]);
  const [formData, setFormData] = useState({
    placeName: initial,
    address: '',
    categoryIds: [] as number[],
    tagIds: [] as number[],
    mapLinks: {
      naverMap: '',
      kakaoMap: '',
      googleMap: '',
    },
    isPartnership: false,
    partnershipContent: '',
    thumbnail: null as File | null,
    latitude: null as number | null,
    longitude: null as number | null,
  });
  const navigate = useNavigate();
  const [isImageProcessing, setIsImageProcessing] = useState(false);
  const [isSubmitProcessing, setIsSubmitProcessing] = useState(false);
  const imageRequest = useRef<symbol | null>(null);
  const submitInFlight = useRef(false);

  useEffect(() => {
    const fetchCategory = async () => {
      const res = await fetchCategories();
      setCategories(res.data);
    };

    const fetchTags = async () => {
      const res = await fetchTagList();
      setTags(res.data);
    };

    fetchCategory();
    fetchTags();
  }, []);

  useEffect(() => {
    return () => {
      imageRequest.current = null;
    };
  }, []);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'partnershipContent' && {
        isPartnership: value.trim() !== '',
      }),
    }));
  };

  const handleCategoryClick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const categoryId = Number(e.target.value);
    const checked = e.target.checked; //boolean값

    setFormData((prev) => ({
      ...prev,
      categoryIds: checked
        ? [...prev.categoryIds, categoryId]
        : prev.categoryIds.filter((id) => id !== categoryId),
    }));
  };

  const handleMapLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      mapLinks: { ...prev.mapLinks, [name]: value },
    }));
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
    const file = input.files?.[0];
    if (!file || submitInFlight.current) return;
    input.value = '';

    const request = Symbol();
    imageRequest.current = request;
    setIsImageProcessing(true);

    try {
      const processedFile = await prepareUploadImage(file);
      if (imageRequest.current !== request) return;
      setFormData((prev) => ({
        ...prev,
        thumbnail: processedFile,
      }));
    } catch (err) {
      if (imageRequest.current !== request) return;
      console.error('이미지 처리 중 오류:', err);
      toast.error('이미지 처리 중 문제가 발생했습니다.');
    } finally {
      if (imageRequest.current === request) {
        imageRequest.current = null;
        setIsImageProcessing(false);
      }
    }
  };

  const removeImage = () => {
    if (submitInFlight.current) return;
    imageRequest.current = null;
    setIsImageProcessing(false);
    setFormData((prev) => ({
      ...prev,
      thumbnail: null,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isImageProcessing || imageRequest.current || submitInFlight.current) {
      return;
    }

    submitInFlight.current = true;
    setIsSubmitProcessing(true);

    try {
      const placePayload = {
        placeName: formData.placeName,
        address: formData.address,
        categoryIds: formData.categoryIds,
        tagIds: formData.tagIds,
        mapLinks: formData.mapLinks,
        isPartnership: formData.isPartnership,
        partnershipContent: formData.partnershipContent,
        latitude: formData.latitude,
        longitude: formData.longitude,
      };

      const submitData = new FormData();

      submitData.append(
        'place',
        new Blob([JSON.stringify(placePayload)], {
          type: 'application/json',
        }),
      );

      if (formData.thumbnail) {
        submitData.append('thumbnail', formData.thumbnail);
      }

      await postPlace(submitData);

      toast.success('장소가 성공적으로 등록되었습니다');
      setIsFormOpen(false);
      navigate(
        `/admin/places?keyword=${encodeURIComponent(formData.placeName)}`,
      );
    } catch (error) {
      console.log('등록실패:', error);
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message ?? '장소를 등록하지 못했어요.');
    } finally {
      submitInFlight.current = false;
      setIsSubmitProcessing(false);
    }
  };

  const { results, isOpen, isLoading, runLookUp, close } = usePlaceLookUp();

  const handlePlaceLookUp = async () => {
    await runLookUp(formData.placeName);
  };

  const handleSelectPlace = async (place: PlaceLookUpItemResponseProps) => {
    setFormData((prev) => ({
      ...prev,
      placeName: place.name,
      address: place.address,
      latitude: place.latitude,
      longitude: place.longitude,
    }));

    const url = await CreatePlaceUrl({
      id: place.id,
      name: place.name,
    });

    setFormData((prev) => ({
      ...prev,
      mapLinks: {
        kakaoMap: url.kakaoUrl,
        naverMap: url.naverUrl,
        googleMap: url.googleUrl,
      },
    }));

    close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        onClick={() => setIsFormOpen(false)}
        className="absolute inset-0 bg-black/40"
        aria-label="close"
      />

      <div className="relative mx-auto max-h-[700px] w-[95%] overflow-scroll rounded-xl bg-white px-10 py-10 lg:max-h-[800px] lg:w-[80%]">
        <button
          type="button"
          onClick={() => setIsFormOpen(false)}
          className="absolute top-7 right-10"
          aria-label="close"
        >
          ✕
        </button>
        <h1 className="flex w-full border-b py-7 text-4xl text-[#8BE24A]">
          장소 추가
        </h1>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-7 px-7">
          <div className="relative flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <div className="text-lg">장소명</div>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2"
              />
            </div>
            <div className="flex gap-2">
              <input
                name="placeName"
                value={formData.placeName}
                onChange={handleTextChange}
                className="x-2 flex-1 cursor-pointer rounded-lg border px-2 py-2 placeholder:text-sm"
                placeholder="장소명을 입력하세요"
              />
              <button
                type="button"
                className="cursor-pointer rounded-lg border bg-[#77db30] px-4 py-2 whitespace-nowrap text-white"
                onClick={handlePlaceLookUp}
              >
                {isLoading ? '검색중...' : '장소 확인하기'}
              </button>
            </div>
            {isOpen && (
              <PlaceLookUpModal
                items={results}
                onClose={close}
                onSelect={handleSelectPlace}
              />
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <div className="text-lg">카테고리</div>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              {categories.map((category) => (
                <label
                  key={category.categoryId}
                  className="flex cursor-pointer items-center gap-1 text-base"
                >
                  <input
                    type="checkbox"
                    value={category.categoryId}
                    checked={formData.categoryIds.includes(category.categoryId)}
                    onChange={handleCategoryClick}
                    className="h-4 w-4 appearance-none rounded-full bg-[#EAEAEA] checked:border-none checked:bg-[#8BE34A]"
                  />
                  {category.categoryName}
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-lg">제휴내용</div>
            <input
              name="partnershipContent"
              value={formData.partnershipContent}
              onChange={handleTextChange}
              className="rounded-lg border px-2 py-1 placeholder:text-sm"
              placeholder="제휴가 있다면 제휴내용을 입력하세요"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <div className="text-lg">주소</div>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2"
              />
            </div>
            <input
              name="address"
              value={formData.address}
              onChange={handleTextChange}
              className="x-2 rounded-lg border px-2 py-1 placeholder:text-sm"
              placeholder="주소명을 입력하세요"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <div className="text-lg">맵링크</div>
            </div>
            <input
              name="naverMap"
              value={formData.mapLinks.naverMap}
              onChange={handleMapLinkChange}
              className="x-2 rounded-lg border px-2 py-1 placeholder:text-sm"
              placeholder="네이버 맵링크을 입력하세요"
            />
            <input
              name="kakaoMap"
              value={formData.mapLinks.kakaoMap}
              onChange={handleMapLinkChange}
              className="x-2 rounded-lg border px-2 py-1 placeholder:text-sm"
              placeholder="카카오 맵링크을 입력하세요"
            />
            <input
              name="googleMap"
              value={formData.mapLinks.googleMap}
              onChange={handleMapLinkChange}
              className="x-2 rounded-lg border px-2 py-1 placeholder:text-sm"
              placeholder="구글 맵링크을 입력하세요"
            />
          </div>

          <div>
            <div className="flex gap-1">
              <div className="text-lg">태그</div>
              <img
                src="/asset/create-review/requireStar.svg"
                alt="필수별표"
                className="mb-3 h-2"
              />
            </div>
            <div className="custom-scroll max-h-40 space-y-2 overflow-auto rounded-md border border-gray-100 p-3 lg:space-x-3">
              {tags.map((tag) => {
                const isSelected = formData.tagIds.includes(tag.tagId);
                return (
                  <TagButton
                    key={tag.tagId}
                    size="large"
                    onClick={() => handleSelectedTags(tag.tagId)}
                    className={isSelected ? 'opacity-100' : 'opacity-60'}
                  >
                    {tag.tagName}
                  </TagButton>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-lg">이미지</div>
            <div className="flex items-center gap-2 px-8 py-5 lg:px-10">
              <input
                id="imageUpload"
                name="image"
                type="file"
                accept="image/*"
                disabled={isSubmitProcessing}
                className="hidden"
                onChange={handleImageChange}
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
                  <p>사진을 추가하세요.</p>
                  {isImageProcessing && (
                    <span role="status">사진 처리 중…</span>
                  )}
                </div>
              </label>

              <div className="flex flex-wrap gap-2">
                {formData.thumbnail && (
                  <div className="relative">
                    <ImageUploadPreview
                      file={formData.thumbnail}
                      alt="미리보기"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={isSubmitProcessing}
                      className="absolute top-1 right-1 cursor-pointer rounded-full bg-black/50 px-1 text-xs text-white"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={isImageProcessing || isSubmitProcessing}
            className="mb-10 cursor-pointer rounded-xl border bg-[#77db30] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isSubmitProcessing ? '등록 중…' : '추가하기'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PlaceRegisterForm;
