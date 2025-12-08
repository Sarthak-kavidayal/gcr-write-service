export function mergeGenericAndBuyerSpecific(
    generic: any,
    buyerSpecific: any
  ) {
    const result = JSON.parse(JSON.stringify(buyerSpecific)); // deep clone buyerSpecific
  
    const genericProviders =
      generic?.message?.catalog?.["bpp/providers"] || [];
  
    const buyerProviders =
      result?.message?.catalog?.["bpp/providers"] || [];
  
    // Merge each provider by ID
    result.message.catalog["bpp/providers"] = buyerProviders.map(
      (buyerProv: any) => {
        const genericProv = genericProviders.find(
          (g: any) => g.id === buyerProv.id
        );
  
        if (!genericProv) {
          // Buyer provider not in generic → keep buyer provider as is
          return buyerProv;
        }
  
        return {
          ...buyerProv,
          items: mergeListsById(
            genericProv.items || [],
            buyerProv.items || []
          ),
          locations: mergeListsById(
            genericProv.locations || [],
            buyerProv.locations || []
          ),
        };
      }
    );
  
    return result;
  }
  
  /**
   * Merge arrays by id:
   * - If id exists in buyer → override generic
   * - Else keep generic
   * - Add buyer items that do not exist in generic
   */
  function mergeListsById(genericList: any[], buyerList: any[]) {
    const merged = [];
  
    const buyerById = new Map(buyerList.map((obj) => [obj?.id, obj]));
  
    // 1. Start with generic, override if buyer has same id
    for (const g of genericList) {
      if (!g || !g.id) continue;
  
      if (buyerById.has(g.id)) {
        merged.push(buyerById.get(g.id));
        buyerById.delete(g.id);
      } else {
        merged.push(g);
      }
    }
  
    // 2. Add remaining buyer items
    for (const leftover of buyerById.values()) {
      if (leftover) merged.push(leftover);
    }
  
    return merged;
  }
  