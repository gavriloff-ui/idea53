import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/data/catalog';
import { formatPrice, rooms } from '@/data/catalog';
export function ProductCard({ product }: { product: Product }) { return <article className="productCard"><Link href={`/product/${product.slug}`} className="productImage"><Image src={product.image} alt={product.name} width={900} height={650} sizes="(max-width: 800px) 100vw, 33vw" />{product.badge && <span>{product.badge}</span>}</Link><div className="productBody"><small>{rooms[product.room].name} · {product.series}</small><h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3><p>{product.description}</p><div className="productBottom"><b>от {formatPrice(product.price)}</b><em>{product.modules} модулей</em></div></div></article>; }
