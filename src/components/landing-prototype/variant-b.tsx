import { Footer, Header, gutter } from './shared';
import { TaskFinder } from './task-finder';

/** An index of tasks, whichever product they need. */
export function VariantB() {
  return (
    <>
      <Header />
      <main className={`${gutter} flex-1 py-10 md:py-14`}>
        <TaskFinder />
      </main>
      <Footer />
    </>
  );
}
