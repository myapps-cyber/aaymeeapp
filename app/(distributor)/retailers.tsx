import { useGet } from '../../src/lib/hooks';
import { FreelancerRetailers } from '../../src/ui/FreelancerScreens';
import { RetailerList } from '../../src/ui/RetailerScreens';

export default function Retailers() {
  const me = useGet<any>('/distributor/me');
  if (me.data?.is_freelancer) return <FreelancerRetailers createRoute="/(distributor)/retailer-new" />;
  return <RetailerList createRoute="/(distributor)/retailer-new" />;
}
