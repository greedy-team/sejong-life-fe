import { api } from '../../../api/api';
import type { CategoryListResponse, TagListResponse } from '../model/types';

// 카테고리 api
export const fetchCategories = async (): Promise<CategoryListResponse> => {
  try {
    const response = await api.get<CategoryListResponse>('/api/categories');
    return response.data;
  } catch (error) {
    console.error('카테고리 조회 실패:', error);
    throw error;
  }
};

// 카테고리별 태그 api
export const fetchCategoryTags = async (
  categoryId?: number,
): Promise<TagListResponse> => {
  try {
    const response = await api.get<TagListResponse>(`/api/tags`, {
      params: categoryId ? { categoryId } : {},
    });
    return response.data;
  } catch (error) {
    console.error('태그 조회 실패:', error);
    throw error;
  }
};
