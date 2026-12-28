import { Redirect } from 'expo-router';
import { useGet } from '../../src/lib/hooks';
import { Loading } from '../../src/ui/kit';
import { OrdersScreen } from '../../src/ui/OrdersScreen';

export default function DistributorOrders() {
  const me = useGet<any>('/distributor/me');
  if (me.isLoading) return <Loading />;
  // a freelancer has no orders: its home is the earnings page
  if (me.data?.is_freelancer) return <Redirect href="/(distributor)/earnings" />;
  return <OrdersScreen />;
}
