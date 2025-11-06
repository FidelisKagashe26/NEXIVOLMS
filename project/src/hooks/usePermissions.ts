import { useEffect, useState } from "react";
import { meStore } from "@/lib/auth";
import { getUserEffectivePerms } from "@/services/users";

export function usePermissions() {
  const me = meStore.get();
  const [perms, setPerms] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;
    async function run() {
      if (!me) { setPerms([]); return; }
      const list = await getUserEffectivePerms(me.id);
      if (mounted) setPerms(list);
    }
    run();
    return () => { mounted = false; };
  }, [me?.id]);

  const has = (p: string) => perms.includes(p);
  return { perms, has };
}
