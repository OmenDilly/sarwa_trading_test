import { useLocalSearchParams, useRouter } from 'expo-router';
import { Detail } from '@/pages/detail';

export default function Stock() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return <Detail id={id} back={() => router.canGoBack() ? router.back() : router.replace('/')} />;
}
