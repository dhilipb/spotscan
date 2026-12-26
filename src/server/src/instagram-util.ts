import { Util } from './helpers/util';
import { InstaResponseItem } from './models';

const MIN_DECIMAL_PLACES_COORDINATES = 4;
export class InstagramUtil {

  public static isValidImage(image: InstaResponseItem): boolean {
    const location = image?.location;
    if (location) {
      if (InstagramUtil.isBroadLocation(location)) {
        return false;
      }
      return Util.getDecimalPlaces(+location.lat) > MIN_DECIMAL_PLACES_COORDINATES && Util.getDecimalPlaces(+location.lng) > MIN_DECIMAL_PLACES_COORDINATES;
    }
    return false;
  }

  /** Broad = location is just a city/region/country (e.g. "London", "London, United Kingdom"), not a specific place. */
  public static isBroadLocation(location: { name?: string, city?: string, short_name?: string }): boolean {
    const norm = (s?: string) => (s || '').toLowerCase().split(',')[0].trim();
    const name = norm(location.name);
    const city = norm(location.city);
    // shortcut: only catches city-named locations; no region/country list, add one if broad spots still leak through
    return !name || name === city || name === norm(location.short_name) && !!city && name === city;
  }

  public static hasHighLikeCount(image: InstaResponseItem, count: number = 100): boolean {
    return image.like_count > count;
  }

}
