import { useEffect, useState } from 'react';

/**
 * The id of the section nearest the top of the screen, for highlighting
 * the matching entry in the "On this page" list.
 */
const useActiveSection = (ids: string[]): string | undefined => {
  const [activeId, setActiveId] = useState<string | undefined>(ids[0]);
  const idsKey = ids.join(',');

  useEffect(() => {
    setActiveId((current) =>
      current && ids.includes(current) ? current : ids[0]
    );
    if (typeof IntersectionObserver === 'undefined' || !ids.length) {
      return undefined;
    }

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            visible.add(target.id);
          } else {
            visible.delete(target.id);
          }
        });
        // the first section, in page order, inside the band near the top
        const first = ids.find((id) => visible.has(id));
        if (first) {
          setActiveId(first);
        }
      },
      { rootMargin: '-20% 0px -60% 0px' }
    );

    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  return activeId;
};

export default useActiveSection;
