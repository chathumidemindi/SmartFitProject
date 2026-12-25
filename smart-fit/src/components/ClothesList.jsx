import { Link } from 'react-router-dom';

const ClothesList = ({ items, selectedId, onSelect, actions }) => (
	<div className="clothes-grid">
		{items.map((item) => {
			const isSelected = selectedId === item.id;

			return (
				<article
					key={item.id}
					className={isSelected ? 'clothes-card clothes-card--selected' : 'clothes-card'}
				>
					<button
						type="button"
						className="clothes-card-hit"
						onClick={() => onSelect?.(item)}
						aria-pressed={isSelected}
					>
						<div className="clothes-media">
							<img src={(item.images && item.images.length > 0) ? item.images[0] : item.image} alt={item.name} loading="lazy" />
						</div>
						<div className="clothes-content">
							<div className="clothes-meta">
								<span className="clothes-category">{item.category}</span>
								<span className="clothes-price">${item.price}</span>
							</div>
							<h3>{item.name}</h3>
							{item.tags?.length ? (
								<p className="clothes-tags">{item.tags.join(' · ')}</p>
							) : (
								<p className="clothes-tags">&nbsp;</p>
							)}
						</div>
					</button>
					<div className="clothes-actions">
						{actions ? (
							actions(item)
						) : (
							<>
								<Link className="btn btn-tertiary" to={`/product/${item.id}`}>
									View Details
								</Link>
								<Link className="btn btn-secondary" to={`/try-on?productId=${encodeURIComponent(item.id)}`}>
									Try On
								</Link>
							</>
						)}
					</div>
				</article>
			);
		})}
	</div>
);

export default ClothesList;
