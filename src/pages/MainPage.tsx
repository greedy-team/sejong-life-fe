import Banner from '../components/place-item-container/Banner';
import ItemContainer from '../components/place-item-container/ItemContainer';
import PageRouterButton from '../components/share/PageRouterButton';
import RequestError from '../components/share/RequestError';
import Footer from '../layout/components/Footer';
import { useHotPlaces } from '../features/main/hooks';
import SearchBar from '../components/share/SearchBar';
import { useNavigate } from 'react-router-dom';
import MapNavigateButton from '../components/share/MapNavigateButton';

const menus = [
  {
    label: '전체',
    icon: '/asset/pageRouterButton/allItemIcon.svg',
    category: '전체',
  },
  {
    label: '식당',
    icon: '/asset/pageRouterButton/restaurantIcon.svg',
    category: '식당',
  },
  {
    label: '카페',
    icon: '/asset/pageRouterButton/cafeIcon.svg',
    category: '카페',
  },
  {
    label: '생활/문화',
    icon: '/asset/pageRouterButton/lifeIcon.svg',
    category: '생활/문화',
  },
  {
    label: '쇼핑',
    icon: '/asset/pageRouterButton/shoppingIcon.svg',
    category: '쇼핑',
  },
  {
    label: '여가',
    icon: '/asset/pageRouterButton/leisureIcon.svg',
    category: '여가',
  },
];

const MainPage = () => {
  const { data: hotPlacesData, isLoading, isError, refetch } = useHotPlaces();
  const navigate = useNavigate();

  return (
    <>
      <div className="w-full overflow-x-hidden">
        {/* <MeetingBanner /> */}
        <Banner />
        <div className="flex justify-center">
          <SearchBar />
        </div>

        <div className="mx-auto grid max-w-md grid-cols-4 justify-items-center gap-3 px-4 pt-4 sm:gap-5">
          {menus.map((m) => (
            <PageRouterButton
              key={m.label}
              to={`/explore?category=${encodeURIComponent(m.category)}`}
              icon={m.icon}
            >
              <span>{m.label}</span>
            </PageRouterButton>
          ))}

          <PageRouterButton
            to="/roulette"
            icon="/asset/pageRouterButton/rouletteIcon.svg"
          >
            <span>룰렛</span>
          </PageRouterButton>
        </div>

        <div className="mt-10 mb-8 border-b border-gray-100" />
        {isLoading && (
          <p role="status" className="text-center">
            인기 장소를 불러오는 중...
          </p>
        )}
        {isError && (
          <RequestError onRetry={() => refetch()}>
            인기 장소를 불러오지 못했어요.
          </RequestError>
        )}
        {hotPlacesData && (
          <ItemContainer
            iconSrc="/asset/itemContainer/hotPlaceIcon.svg"
            title="Hot Places"
            items={hotPlacesData.data}
          />
        )}
      </div>
      <div className="bottom-fab fixed left-1/2 z-50 -translate-x-1/2">
        <MapNavigateButton onClick={() => navigate('/map')} />
      </div>
      <Footer />
    </>
  );
};

export default MainPage;
